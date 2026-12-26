"""Optional CNINFO full-year attachment helper. The agent checks the PDF after use."""
import argparse
import hashlib
import json
import os
import re
import stat
from http.client import HTTPException
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

TZ = timezone(timedelta(hours=8))
SITE = "https://www.cninfo.com.cn"
QUERY = SITE + "/new/hisAnnouncement/query"
BASE = "https://static.cninfo.com.cn/"
PROMPT = "第一步：复制这段提示词.txt"


def configure_streams():
    # PowerShell can read native pipes using the console code page even
    # when Python chose the Windows ANSI code page for redirected output.
    encoding = 'utf-8'
    explicit = os.environ.get('PYTHONIOENCODING', '').split(':')[0]
    if sys.platform == 'win32' and not explicit and not sys.flags.utf8_mode:
        try:
            import ctypes
            if ctypes.windll.kernel32.GetConsoleOutputCP() == 936:
                encoding = 'gbk'
        except (ImportError, AttributeError, OSError):
            pass
    for stream in (sys.stdout, sys.stderr):
        if stream is None or not hasattr(stream, 'reconfigure'):
            continue
        if stream.isatty() or explicit:
            stream.reconfigure(errors='backslashreplace')
        else:
            stream.reconfigure(encoding=encoding, errors='backslashreplace')


class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise ValueError("拒绝跳转，请人工核对公告域名")


def read_url(url, fields=None, limit=12_000_000):
    data = urlencode(fields).encode() if fields else None
    req = Request(url, data=data, headers={"Referer": SITE + "/", "User-Agent": "Mozilla/5.0"})
    with build_opener(Direct).open(req, timeout=35) as response:
        body = response.read(limit + 1)
        if response.status != 200 or len(body) > limit:
            raise ValueError("响应异常或文件过大，请按公告页核实")
        return body


def plain(p):
    return not p.is_symlink() and not (getattr(p.lstat(), "st_file_attributes", 0)
                                       & stat.FILE_ATTRIBUTE_REPARSE_POINT)


def bind(root):
    if not root.is_absolute() or not root.is_dir() or not plain(root):
        raise ValueError("请指定实际解压工作目录的绝对路径")
    w = root.resolve(strict=True)
    skill = w / "check-financial-reports"
    d = w / "财报原件"
    if not all(p.is_file() and plain(p) for p in (w / PROMPT, skill / "SKILL.md")) \
            or not plain(skill) or not d.is_dir() or not plain(d) or d.resolve() != d:
        raise ValueError("未找到三项或路径有链接，禁止改用安装目录")
    return d


def official(code, year, end):
    stocks = json.loads(read_url(SITE + "/new/data/szse_stock.json"))["stockList"]
    entries = [s for s in stocks if s["code"] == code and s["category"] == "A股"]
    if len(entries) != 1 or not re.fullmatch(r"[0-9]+", entries[0]["orgId"]):
        raise ValueError("请核实证券市场和代码")
    stock = entries[0]
    title = f"{year}年年度报告"
    fields = dict(stock=code + "," + stock["orgId"], category="category_ndbg_szsh;",
                  pageNum=1, pageSize=30, tabName="fulltext", column="szse",
                  seDate=f"{year+1}-01-01~{end}", isHLtitle="true")
    hits = []
    for n in range(1, 11):
        fields["pageNum"] = n
        page = json.loads(read_url(QUERY, fields))
        for r in page.get("announcements") or []:
            day = datetime.fromtimestamp(int(r["announcementTime"]) / 1000, TZ).date()
            if day > end or day.year <= year or r["secCode"] != code or r["orgId"] != stock["orgId"]:
                continue
            name = re.sub(r"\s", "", r["announcementTitle"])
            if str(year) not in name or "摘要" in name or "英文" in name:
                continue
            if name != title or not re.fullmatch(f"finalpage/{day}/[0-9]+[.]pdf", r["adjunctUrl"], re.I):
                raise ValueError("另有版本或附件格式不明，请核对官方公告列表")
            hits.append(dict(code=code, year=year, issuer=r["secName"], title=title,
                             publication=str(day), precision="上海日期", source="巨潮资讯",
                             listing=QUERY, orgId=stock["orgId"], version="公告所附全文，待核更正",
                             url=BASE + r["adjunctUrl"]))
        if not page.get("hasMore"):
            break
    else:
        raise ValueError("查询未穷尽，请核对公告页")
    if len(hits) != 1:
        raise ValueError("截至指定日期未唯一定位年度报告全文，请复核公告和日期")
    return hits[0]


def digest(p):
    h = hashlib.sha256()
    with p.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def cached(d, code, year, end, hit):
    for f in d.glob(f"{code}_{year}_*.source.json"):
        if not plain(f) or not f.is_file() or f.stat().st_size > 32768:
            continue
        try:
            row = json.loads(f.read_text(encoding="utf-8"))
            if row["code"] != code or row["year"] != year or date.fromisoformat(row["publication"]) > end:
                continue
            if hit and any(row.get(k) != hit[k] for k in ("url", "publication", "title", "orgId")):
                continue
            name = row["file"]
            if not name or any(x in name for x in ("/", "\\", ":", "\x00")) or not name.lower().endswith(".pdf"):
                continue
            p = d / name
            if p.is_file() and plain(p) and digest(p) == row["sha256"]:
                return p
        except (OSError, KeyError, ValueError, TypeError, AttributeError, RecursionError):
            continue


def save_new(d, stem, suffix, data):
    for i in range(10000):
        path = d / (stem + (f"_{i}" if i else "") + suffix)
        try:
            with path.open("xb") as stream:
                stream.write(data)
            return path
        except FileExistsError:
            continue
    raise ValueError("同名冲突过多，请检查目录")


def run(root, code, year, end, offline=False):
    d = bind(root)
    if not re.fullmatch(r"[0-9]{6}", code) or not 1990 <= year < end.year or end > datetime.now(TZ).date():
        raise ValueError("查验六位代码、年度和截至日，未到报告期末或未来日期不取件")
    hit = None if offline else official(code, year, end)
    p = cached(d, code, year, end, hit)
    if p:
        return ("离线记录匹配，公开性待核" if offline else "复用，待核正文"), p.name
    if offline:
        raise ValueError("离线，无匹配的已校验工具记录，请另查用户原件")
    # Stop before the attachment request if the destination cannot accept a file.
    from tempfile import TemporaryFile
    with TemporaryFile(dir=d):
        pass
    data = read_url(hit["url"], limit=160_000_000)
    if not data.startswith(b"%PDF-") or b"%%EOF" not in data[-2048:]:
        raise ValueError("附件并非完整 PDF，请查官网")
    sha = hashlib.sha256(data).hexdigest()
    stem = f"{code}_{year}_年报_{hit['publication']}_{sha[:12]}"
    p = next((f for f in d.iterdir() if plain(f) and f.is_file() and f.suffix.lower() == ".pdf"
              and f.stat().st_size == len(data) and digest(f) == sha), None)
    status = "原件已存在，补来源" if p else "新增"
    if p is None:
        p = save_new(d, stem, ".pdf", data)
    if bind(root) != d or not plain(p) or digest(p) != sha:
        raise ValueError("原件落盘后校验失败，暂勿使用")
    hit.update(file=p.name, sha256=sha, size=len(data), obtained=datetime.now(TZ).isoformat(timespec="seconds"),
               market="A股，具体交易所及合并范围由 Agent 核正文")
    log = save_new(d, stem, ".source.json", (json.dumps(hit, ensure_ascii=False, indent=2) + "\n").encode())
    if json.loads(log.read_text(encoding="utf8")) != hit:
        raise ValueError("原件已写入但来源未能核实")
    return status + "，字节已核，待核正文", p.name


if __name__ == "__main__":
    configure_streams()
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", type=Path, required=True)
    ap.add_argument("--code", required=True)
    ap.add_argument("--year", type=int, required=True)
    ap.add_argument("--cutoff", type=date.fromisoformat, required=True)
    ap.add_argument("--offline", action="store_true")
    a = ap.parse_args()
    try:
        print(*run(a.root, a.code, a.year, a.cutoff, a.offline))
    except (OSError, ValueError, KeyError, TypeError, OverflowError, AttributeError, HTTPException) as exc:
        print("未完成核验，请检查原件目录并转主流程。", exc, file=sys.stderr)
        sys.exit(2)
