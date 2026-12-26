"""离线复算单一主体的已标准化期间数据，仅输出算术底稿。"""
import argparse
import csv
import io
import os
import sys
from contextlib import redirect_stdout
from datetime import date
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP

FIELDS = '期间 公开日 来源 天数 收入 成本 净利 归母 少数 销售收现 经营流入 经营流出 经营净额 调节合计 投资净额 筹资净额 汇率 期初现金 期末现金 期初应收 期末应收 期初存货 期末存货 购建支付 资产 负债 权益 可用钱 短债'.split()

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


def show(x):
    return str(x.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))

def calculate(d, old):
    def emit(label, keys, formula, calculation, denominator=None):
        keys = keys.split()
        missing = [k for k in keys if d.get(k) is None]
        if missing:
            print(label, '缺', '、'.join(missing))
            return
        if denominator and d[denominator] <= 0:
            print(label, denominator + '非正，停算，保留金额')
            return
        values = [d[k] for k in keys]
        print(label, formula.format(*('('+str(v)+')' if v<0 else str(v) for v in values)), '=', show(calculation(*values)))
    emit('资产残差','资产 负债 权益','{}-{}-{}',lambda a,b,c:a-b-c)
    emit('归属残差','净利 归母 少数','{}-{}-{}',lambda a,b,c:a-b-c)
    emit('经营收付残差','经营流入 经营流出 经营净额','{}-{}-{}',lambda a,b,c:a-b-c)
    emit('经营调节残差','净利 调节合计 经营净额','{}+{}-{}',lambda a,b,c:a+b-c)
    emit('现金残差','期初现金 经营净额 投资净额 筹资净额 汇率 期末现金','{}+{}+{}+{}+{}-{}',lambda a,b,c,e,f,g:a+b+c+e+f-g)
    emit('净现差','经营净额 净利','{}-{}',lambda a,b:a-b)
    emit('经营净额/净利','经营净额 净利','{}÷{}',lambda a,b:a/b,'净利')
    emit('购建后余额','经营净额 购建支付','{}-{}',lambda a,b:a-b)
    emit('短债覆盖','可用钱 短债','{}÷{}',lambda a,b:a/b,'短债')
    emit('毛利率%','收入 成本','({0}-{1})÷{0}×100',lambda a,b:100*(a-b)/a,'收入')
    emit('收现比%','销售收现 收入','{}÷{}×100',lambda a,b:100*a/b,'收入')
    for item,base in [('应收','收入'),('存货','成本')]:
        emit('期末'+item+'天数','期末'+item+' '+base+' 天数','{}÷{}×{}',lambda a,b,c:a*c/b,base)
        emit('平均'+item+'天数','期初'+item+' 期末'+item+' '+base+' 天数','({}+{})÷2÷{}×{}',lambda a,b,c,e:(a+b)*e/(2*c),base)
    if old:
        for k in ['现金','应收','存货']:
            d['上期末'+k]=old['期末'+k]
            emit(k+'衔接差','期初'+k+' 上期末'+k,'{}-{}',lambda a,b:a-b)
        for k in ['收入','期末应收','净利','经营净额','成本','期末存货']:
            prev='上期'+k
            d[prev]=old[k]
            emit(k+'变化',k+' '+prev,'{}-{}',lambda a,b:a-b)
            if d[k] is not None and d[k]>0:
                emit(k+'增长%',k+' '+prev,'({}÷{}-1)×100',lambda a,b:(a/b-1)*100,prev)

def run(path, cutoff):
    old=None
    last_year=None
    seen=set()
    with open(path, encoding='utf-8-sig', newline='') as f:
        rows=csv.DictReader(f)
        if not rows.fieldnames or len(set(rows.fieldnames))!=len(rows.fieldnames) or not set(FIELDS[:3])<=set(rows.fieldnames) or set(rows.fieldnames)-set(FIELDS):
            raise ValueError('表头不符，请用样例列名，至少保留期间、公开日、来源')
        for index,row in enumerate(rows,2):
            if None in row:
                raise ValueError('第%d行多列，请检查千分位和逗号'%index)
            stamp=(row['公开日'] or '').strip()
            if cutoff:
                try:
                    published=date.fromisoformat(stamp)
                    if published.isoformat()!=stamp:
                        raise ValueError
                except ValueError:
                    print('第%d行排除，公开日未知'%index)
                    old=None
                    continue
                if published>cutoff:
                    print('第%d行排除，超过截止日'%index)
                    old=None
                    continue
            period=(row['期间'] or '').strip()
            src=(row['来源'] or '').strip()
            if not period or not src or period in seen:
                raise ValueError('缺期间、来源或期间重复，请人工核版本')
            seen.add(period)
            d={}
            for k in FIELDS[3:]:
                value=(row.get(k) or '').strip()
                if not value:
                    d[k]=None
                    old=None
                    continue
                try:
                    v=Decimal(value)
                except InvalidOperation:
                    raise ValueError('第%d行%s非数字'%(index,k)) from None
                if not v.is_finite() or abs(v.adjusted())>21:
                    raise ValueError('第%d行%s超出数值范围'%(index,k))
                if (k=='天数' and (v<=0 or v!=int(v))) or (k in ('购建支付','经营流出','经营流入') and v<0):
                    raise ValueError('请核天数或收付正号')
                d[k]=v
            print('\n',period,stamp or '日期未知',src)
            year=int(period) if len(period)==4 and period.isdecimal() else None
            if old and (year is None or last_year is None or year != last_year + 1):
                print('年度不连续或标签未确认，跳过跨期比较')
                old=None
            calculate(d,old)
            last_year=year
            old=d
    if not seen:
        print('没有可用期间，停止复算')

if __name__=='__main__':
    configure_streams()
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('csv')
    parser.add_argument('--cutoff',type=date.fromisoformat,help='按当地日终，YYYY-MM-DD')
    parser.add_argument('--output', metavar='FILE', help='另存为 UTF-8 文本，不覆盖已有文件')
    args=parser.parse_args()
    try:
        if args.output:
            # Validate before creating the file. Preserve all Unicode source labels.
            result=io.StringIO()
            with redirect_stdout(result):
                run(args.csv,args.cutoff)
            with open(args.output, 'x', encoding='utf-8') as f:
                f.write(result.getvalue())
        else:
            run(args.csv,args.cutoff)
    except (ValueError, csv.Error, OSError, InvalidOperation) as exc:
        parser.error(str(exc))

