"""Build the org chart workbooks from assets/templates/org/starters.json.

Needs XlsxWriter. Run from the repository root after editing starters.json.
The "Org Chart" sheet keeps its headers in row 1: assets/js/org.js reads them.
"""
import datetime
import json
from pathlib import Path
import xlsxwriter

OUT = Path('assets/templates/org')
LIMIT = 500
NAVY, SEA, MINT, LINE, INPUT = '#102C38', '#09685E', '#E1F3EF', '#C3D8DB', '#FFFBEA'
T = {
 'ar': dict(
  font='Arial', start='ابدأ هنا', lists='القوائم', title='قالب الهيكل التنظيمي',
  blank='قالب فارغ', vacant='شاغر',
  sub='املأ ورقة Org Chart، ثم استورد الملف في hossamaly.com لعرض الهيكل.',
  heads=['رقم الموظف', 'الاسم', 'المسمى الوظيفي', 'الشركة', 'القسم', 'رقم المدير', 'المدير', 'المراجعة'],
  steps=['الخطوات', 'اكتب كل موظف أو وظيفة في صف واحد في ورقة Org Chart.',
   'اختر رقم المدير من القائمة. اترك الخانة فارغة لأعلى منصب.',
   'للوظيفة غير المشغولة، اكتب «شاغر» في خانة الاسم.',
   'راجع عمود «المراجعة» حتى تختفي الملاحظات الحمراء.',
   'احفظ الملف، ثم اختر «استيراد Excel» في صفحة الهيكل التنظيمي.'],
  sums=['ملخص الملف', 'إجمالي الوظائف', 'المشغولة', 'الشاغرة', 'أعلى الهيكل', 'ملاحظات تحتاج مراجعة'],
  note='الخلايا الصفراء للكتابة. العمودان الأخيران يُحسبان تلقائيًا. يتسع القالب لعدد 500 صف.',
  listnote='عدّل الأقسام والشركات هنا لتظهر في القوائم المنسدلة.', dept='الأقسام', co='الشركات',
  msg=['رقم ناقص', 'اسم ناقص', 'رقم مكرر', 'الموظف مدير نفسه', 'مدير غير موجود', 'أعلى الهيكل', 'سليم'],
  tip=('رقم المدير', 'اختر رقم المدير المباشر. اتركه فارغًا لأعلى منصب.'), nametip=('الاسم', 'اكتب «شاغر» للوظيفة غير المشغولة.')),
 'en': dict(
  font='Arial', start='Start here', lists='Lists', title='Org chart template',
  blank='Blank template', vacant='Vacant',
  sub='Fill in the Org Chart sheet, then import the file at hossamaly.com to see the chart.',
  heads=['Employee ID', 'Name', 'Job title', 'Company', 'Department', 'Manager ID', 'Manager', 'Check'],
  steps=['Steps', 'Enter each employee or position on one row of the Org Chart sheet.',
   'Pick the manager ID from the list. Leave it blank for the top position.',
   'For an open position, type "Vacant" in the Name column.',
   'Work through the Check column until no red notes remain.',
   'Save the file, then choose "Import Excel" on the org chart page.'],
  sums=['File summary', 'Total positions', 'Filled', 'Vacant', 'Top level', 'Rows to review'],
  note='Type in the yellow cells. The last two columns fill themselves. The template holds 500 rows.',
  listnote='Edit departments and companies here to change the drop-down lists.', dept='Departments', co='Companies',
  msg=['Missing ID', 'Missing name', 'Duplicate ID', 'Reports to self', 'Manager not found', 'Top level', 'OK'],
  tip=('Manager ID', 'Pick the direct manager. Leave blank for the top position.'), nametip=('Name', 'Type "Vacant" for an open position.')),
}
KEYS = ['Employee ID', 'Name', 'Job title', 'Company', 'Department', 'Manager ID', 'Manager', 'Check']


def build(lang, slug, title, about, rows, depts, companies):
    t, i = T[lang], 0 if lang == 'ar' else 1
    wb = xlsxwriter.Workbook(OUT / f'Org-Chart-{slug}-{lang.upper()}.xlsx')
    wb.set_properties({'title': title, 'author': 'Hossam Ali', 'created': datetime.datetime(2027, 1, 1)})
    rtl = lang == 'ar'
    def f(**k):
        return wb.add_format({'font_name': t['font'], 'font_size': 11, 'valign': 'vcenter', 'font_color': NAVY,
                              'reading_order': 2 if rtl else 1, 'align': 'right' if rtl else 'left', **k})
    start, sheet, lists = wb.add_worksheet(t['start']), wb.add_worksheet('Org Chart'), wb.add_worksheet(t['lists'])
    for s in (start, sheet, lists):
        s.hide_gridlines(2)
        if rtl:
            s.right_to_left()
    # Start sheet
    start.set_column(0, 0, 3); start.set_column(1, 1, 7); start.set_column(2, 2, 68); start.set_column(3, 3, 4)
    start.set_column(4, 4, 30); start.set_column(5, 5, 12)
    bar = f(bg_color=NAVY, font_color='white', bold=True, font_size=20)
    for c in range(6):
        start.write_blank(0, c, None, bar); start.write_blank(1, c, None, f(bg_color=NAVY))
    start.set_row(0, 42); start.set_row(1, 26)
    start.write(0, 1, title, bar); start.write(1, 1, about or t['sub'], f(bg_color=NAVY, font_color='#C9E2E6'))
    h = f(bold=True, font_size=13, font_color=SEA, bottom=2, bottom_color=SEA)
    start.write(3, 1, t['steps'][0], h); start.write_blank(3, 2, None, h)
    start.write(3, 4, t['sums'][0], h); start.write_blank(3, 5, None, h)
    for n, s in enumerate(t['steps'][1:]):
        start.set_row(4 + n, 30)
        start.write(4 + n, 1, n + 1, f(bold=True, align='center', bg_color=MINT, font_color=SEA, bottom=1, bottom_color='white'))
        start.write(4 + n, 2, s, f(text_wrap=True, bottom=1, bottom_color=LINE, indent=1))
    start.write(10, 1, t['note'], f(font_color='#446269'))
    last = LIMIT + 1
    rng = lambda c: f"'Org Chart'!${c}$2:${c}${last}"
    vac = sum(r['name'] == t['vacant'] for r in rows); tops = sum(not r['manager'] for r in rows)
    forms = [(f'=COUNTA({rng("A")})', len(rows)), ('=F5-F7', len(rows) - vac), (f'=COUNTIF({rng("B")},"{t["vacant"]}")', vac),
             (f'=COUNTIF({rng("H")},"{t["msg"][5]}")', tops),
             ('=' + '+'.join(f'COUNTIF({rng("H")},"{m}")' for m in t['msg'][:5]), 0)]
    num = f(bold=True, font_size=13, align='center', bottom=1, bottom_color=LINE)
    for n, (label, (formula, value)) in enumerate(zip(t['sums'][1:], forms)):
        start.write(4 + n, 4, label, f(bottom=1, bottom_color=LINE)); start.write_formula(4 + n, 5, formula, num, value)
    start.conditional_format('F9', {'type': 'cell', 'criteria': '>', 'value': 0, 'format': wb.add_format({'bg_color': '#FBE3DF', 'font_color': '#A52C1D'})})
    start.set_landscape(); start.fit_to_pages(1, 1)
    # Data sheet
    names = {r['id']: r['job'] if r['name'] == t['vacant'] else r['name'] for r in rows}
    head, auto = f(bold=True, bg_color=NAVY, font_color='white', text_wrap=True, border=1, border_color='#41606A'), None
    auto = f(bold=True, bg_color=SEA, font_color='white', text_wrap=True, border=1, border_color='#41606A')
    cell = f(bg_color=INPUT, border=1, border_color=LINE, num_format='@')
    calc = f(bg_color='#F4F8F8', border=1, border_color=LINE, font_color='#446269')
    sheet.set_row(0, 36)
    for c, (k, label, w) in enumerate(zip(KEYS, t['heads'], [15, 26, 34, 24, 26, 15, 26, 20])):
        sheet.set_column(c, c, w)
        sheet.write(0, c, k if k == label else f'{k}\n{label}', head if c < 6 else auto)
    m = t['msg']
    for n in range(LIMIT):
        x, r = n + 2, rows[n] if n < len(rows) else None
        for c, k in enumerate(['id', 'name', 'job', 'co', 'dept', 'manager']):
            v = r[k] if r else ''
            sheet.write_string(n + 1, c, v, cell) if v else sheet.write_blank(n + 1, c, None, cell)
        ids = f'$A$2:$A${last}'
        sheet.write_formula(n + 1, 6, f'=IF(F{x}="","",IFERROR(IF(INDEX($B$2:$B${last},MATCH(F{x},{ids},0))="{t["vacant"]}",INDEX($C$2:$C${last},MATCH(F{x},{ids},0)),INDEX($B$2:$B${last},MATCH(F{x},{ids},0))),""))', calc, names.get(r['manager'], '') if r else '')
        sheet.write_formula(n + 1, 7, f'=IF(COUNTA(A{x}:F{x})=0,"",IF(A{x}="","{m[0]}",IF(B{x}="","{m[1]}",IF(COUNTIF({ids},A{x})>1,"{m[2]}",IF(F{x}="","{m[5]}",IF(F{x}=A{x},"{m[3]}",IF(COUNTIF({ids},F{x})=0,"{m[4]}","{m[6]}")))))))', calc,
                            (m[6] if r['manager'] else m[5]) if r else '')
    sheet.data_validation(1, 5, LIMIT, 5, {'validate': 'list', 'source': f'=OFFSET($A$2,0,0,MAX(1,COUNTA({ids})),1)', 'input_title': t['tip'][0], 'input_message': t['tip'][1], 'error_type': 'warning'})
    lname = t['lists']
    for c, col in ((4, 'A'), (3, 'B')):
        sheet.data_validation(1, c, LIMIT, c, {'validate': 'list', 'source': f"=OFFSET('{lname}'!${col}$4,0,0,MAX(1,COUNTA('{lname}'!${col}$4:${col}$60)),1)", 'error_type': 'information'})
    sheet.data_validation(1, 1, LIMIT, 1, {'validate': 'any', 'input_title': t['nametip'][0], 'input_message': t['nametip'][1]})
    bad = wb.add_format({'bg_color': '#FBE3DF', 'font_color': '#A52C1D', 'bold': True})
    test = 'OR(' + ','.join(f'$H2="{x}"' for x in m[:5]) + ')'
    sheet.conditional_format(1, 7, LIMIT, 7, {'type': 'formula', 'criteria': '=' + test, 'format': bad})
    sheet.conditional_format(1, 1, LIMIT, 1, {'type': 'formula', 'criteria': f'=$B2="{t["vacant"]}"', 'format': wb.add_format({'bg_color': '#FCEBCB', 'font_color': '#793F10', 'bold': True})})
    sheet.freeze_panes(1, 2); sheet.autofilter(0, 0, LIMIT, 7)
    sheet.set_landscape(); sheet.set_paper(9); sheet.fit_to_pages(1, 0); sheet.repeat_rows(0)
    sheet.print_area(0, 0, max(len(rows), 30), 7)
    # Lists
    lists.set_column(0, 1, 32); lists.set_row(0, 28)
    lists.write(0, 0, t['listnote'], f(font_color='#446269'))
    lists.write(2, 0, t['dept'], head); lists.write(2, 1, t['co'], head)
    for n in range(57):
        for c, vals in enumerate((depts, companies)):
            lists.write(3 + n, c, vals[n], cell) if n < len(vals) else lists.write_blank(3 + n, c, None, cell)
    lists.freeze_panes(3, 0)
    wb.close()


def main():
    data = json.loads((OUT / 'starters.json').read_text('utf-8'))
    for lang in ('ar', 'en'):
        i, t = (0 if lang == 'ar' else 1), T[lang]
        uniq = lambda v: list(dict.fromkeys(x for x in v if x))
        build(lang, 'Blank', t['title'], t['sub'], [], uniq(r['dept'][i] for r in data[0]['rows']), [])
        for s in data:
            rows = [dict(id=r['id'], name=t['vacant'], job=r['job'][i], co=r['co'][i], dept=r['dept'][i], manager=r['manager']) for r in s['rows']]
            build(lang, s['key'].title(), f"{t['title']} · {s['name'][lang]}", s['about'][lang], rows, uniq(r['dept'] for r in rows), uniq(r['co'] for r in rows))


if __name__ == '__main__':
    main()
