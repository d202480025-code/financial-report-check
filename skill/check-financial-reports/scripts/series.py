"""Optional local checks for verified cumulative series. Python 3.9+."""
import argparse
import csv
from datetime import date
from decimal import Decimal, InvalidOperation
import sys
sys.dont_write_bytecode = True
from recheck import configure_streams

KEYS = '主体 口径 年 季 公开日 出处'.split()
FLOW = '收入 成本 净利 经营净额'.split()
STOCK = '货币资金 期末现金 排除项 另加项'.split()


def prepare(file, end):
    data = {}
    with open(file, encoding='utf-8-sig', newline='') as stream:
        rows = csv.DictReader(stream)
        fields = rows.fieldnames or []
        if not set(KEYS) <= set(fields) or len(set(fields)) != len(fields) or set(fields)-set(KEYS+FLOW+STOCK):
            raise ValueError('请核表头，保留主体、口径、年、季、公开日、出处')
        for n, r in enumerate(rows, 2):
            try:
                when = date.fromisoformat(r['公开日'])
            except (ValueError, TypeError):
                print('排除行', n, '日期不明')
                continue
            if when > end:
                print('排除行', n, '超过截止日')
                continue
            if None in r or any(not (r[k] or '').strip() for k in KEYS):
                raise ValueError('第%d行缺定位或列数有误' % n)
            year, q = int(r['年']), int(r['季'])
            if q not in range(1, 5) or not 1900 <= year <= when.year:
                raise ValueError('请核自然年度和季序')
            period_end = date(year, 3*q, (31,30,30,31)[q-1])
            if when < period_end:
                raise ValueError('公开日早于期末，请核版本')
            key = r['主体'].strip(), r['口径'].strip(), year, q
            if key in data:
                raise ValueError('同一季度存在多版，请先核定版本')
            values = {}
            for col in FLOW + STOCK:
                cell = (r.get(col) or '').strip()
                v = Decimal(cell) if cell else None
                if v is not None and (not v.is_finite() or abs(v.adjusted()) > 21):
                    raise ValueError('金额无效或量级异常')
                values[col] = v
            data[key] = values, r['出处'], when
    return data


def run(file, end):
    data = prepare(file, end)
    if not data:
        print('没有可用期间')
    for key in sorted(data):
        company, scope, year, q = key
        v, src, when = data[key]
        old, prevsrc, prevdate = data.get((company,scope,year,q-1), ({},None,None))
        print(company,scope,year,'Q'+str(q),src,when)
        if q > 1:
            print('前季累计依据',prevsrc or '缺同口径前季',prevdate or '')
        for label in FLOW:
            if v[label] is None or (q > 1 and old.get(label) is None):
                print(label,'缺可比累计值')
            elif q == 1:
                print(label,v[label])
            else:
                print(label,v[label],'-',old[label],'=',v[label]-old[label])
        missing = [k for k in STOCK if v[k] is None]
        if missing:
            print('资金勾稽缺','、'.join(missing))
        else:
            cash, closing, excluded, added = [v[k] for k in STOCK]
            print('资金口径残差',cash,'-',excluded,'+',added,'-',closing,'=',cash-excluded+added-closing)


if __name__ == '__main__':
    configure_streams()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('csv')
    parser.add_argument('--cutoff',type=date.fromisoformat,required=True)
    args = parser.parse_args()
    try:
        run(args.csv,args.cutoff)
    except (OSError, ValueError, InvalidOperation, csv.Error) as exc:
        parser.error(str(exc))
