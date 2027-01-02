"""Build the HR hub workbooks. Needs XlsxWriter. Run from the repository root.

Each header keeps its English field name on the first line: hub-reader.js reads that line.
"""
import datetime
import xlsxwriter

NAVY, SEA, MINT, LINE, INPUT = '#102B39', '#086C61', '#E1F3EF', '#C3D8DB', '#FFFBEA'
QAR, TEXT, DATE, TIME = '#,##0.00', '@', 'yyyy-mm-dd', 'hh:mm'
SHEETS = {
 'Employees': [('Employee ID', 'الرقم الوظيفي', 14, TEXT), ('Name', 'الاسم', 26, TEXT), ('Company', 'الشركة', 22, TEXT), ('Department', 'القسم', 22, TEXT), ('Job title', 'المسمى الوظيفي', 26, TEXT), ('Manager ID', 'رقم المدير', 14, TEXT), ('Basic QAR', 'الراتب الأساسي', 14, QAR), ('Gross QAR', 'الراتب الإجمالي', 14, QAR), ('Status', 'الحالة', 12, TEXT), ('Join date', 'تاريخ المباشرة', 15, DATE), ('Last working day', 'آخر يوم عمل', 16, DATE)],
 'Punches': [('Employee ID', 'الرقم الوظيفي', 14, TEXT), ('Date', 'التاريخ', 15, DATE), ('In', 'الدخول', 11, TIME), ('Out', 'الخروج', 11, TIME)],
 'Payroll Run': [('Employee ID', 'الرقم الوظيفي', 14, TEXT), ('Basic QAR', 'الأساسي', 14, QAR), ('Allowances QAR', 'البدلات', 15, QAR), ('Overtime QAR', 'الإضافي', 14, QAR), ('Absence cut QAR', 'خصم الغياب', 16, QAR), ('Leave cut QAR', 'خصم الإجازة', 15, QAR), ('Other adjustments QAR', 'تسويات أخرى', 21, QAR), ('Net pay QAR', 'الصافي', 14, QAR), ('Paid QAR', 'المدفوع', 14, QAR)],
}
ROWS = {'Employees': 500, 'Punches': 2000, 'Payroll Run': 500}
T = {
 'ar': dict(start='ابدأ هنا', title='قالب مركز تحليلات الموارد البشرية', sub='املأ الأوراق التي تحتاجها، ثم اختر «فتح Excel» في hossamaly.com',
  steps=['ورقة Employees أساسية لمعظم الأدوات. اكتب كل موظف في صف واحد.', 'اكتب رقم المدير في Manager ID لفحص الهيكل، واتركه فارغًا لأعلى منصب.', 'ورقة Punches للبصمة: سطر واحد لكل موظف في اليوم. اتركها فارغة إن لم تحتجها.', 'ورقة Payroll Run لشهر واحد. اكتب صفرًا للبنود غير المطبقة.', 'الحالة Active للموظف الحالي وLeft لمن ترك العمل.', 'احفظ الملف بصيغة XLSX دون كلمة مرور.'],
  bad='رقم مكرر', warn='اختر Active أو Left.', note='الخلايا الصفراء للكتابة. الأرقام المكررة تظهر باللون الأحمر.'),
 'en': dict(start='Start here', title='HR Intelligence Hub template', sub='Fill in the sheets you need, then choose “Open Excel” at hossamaly.com',
  steps=['The Employees sheet supports most tools. Use one row per employee.', 'Enter the manager’s ID in Manager ID to check the structure. Leave it blank for the top position.', 'Punches holds clock data: one row per employee per day. Leave it empty if not needed.', 'Payroll Run covers one month. Enter zero for unused items.', 'Use Active for current staff and Left for former staff.', 'Save as XLSX without a password.'],
  bad='Duplicate ID', warn='Choose Active or Left.', note='Type in the yellow cells. Duplicate IDs turn red.'),
}
for lang, t in T.items():
    rtl = lang == 'ar'
    wb = xlsxwriter.Workbook(f'assets/templates/HR-Hub-Template-{lang.upper()}.xlsx')
    wb.set_properties({'title': t['title'], 'author': 'Hossam Ali', 'created': datetime.datetime(2027, 1, 2)})
    f = lambda **k: wb.add_format({'font_name': 'Arial', 'font_size': 11, 'valign': 'vcenter', 'font_color': NAVY, 'align': 'right' if rtl else 'left', 'reading_order': 2 if rtl else 1, **k})
    s = wb.add_worksheet(t['start'])
    s.hide_gridlines(2); s.set_column(0, 0, 3); s.set_column(1, 1, 6); s.set_column(2, 2, 92)
    for c in range(3):
        s.write_blank(0, c, None, f(bg_color=NAVY)); s.write_blank(1, c, None, f(bg_color=NAVY))
    s.set_row(0, 42); s.set_row(1, 26)
    s.write(0, 1, t['title'], f(bg_color=NAVY, font_color='white', bold=True, font_size=20))
    s.write(1, 1, t['sub'], f(bg_color=NAVY, font_color='#C9E2E6'))
    for n, x in enumerate(t['steps']):
        s.set_row(3 + n, 30)
        s.write(3 + n, 1, n + 1, f(bold=True, align='center', bg_color=MINT, font_color=SEA, bottom=1, bottom_color='white'))
        s.write(3 + n, 2, x, f(bottom=1, bottom_color=LINE, indent=1, text_wrap=True))
    s.write(10, 1, t['note'], f(font_color='#446269'))
    if rtl:
        s.right_to_left()
    for name, cols in SHEETS.items():
        w = wb.add_worksheet(name); n = ROWS[name]
        w.hide_gridlines(2); w.set_row(0, 36 if rtl else 24)
        if rtl:
            w.right_to_left()
        for c, (key, label, width, form) in enumerate(cols):
            w.set_column(c, c, width)
            w.write(0, c, f'{key}\n{label}' if rtl else key, f(bold=True, bg_color=NAVY, font_color='white', text_wrap=True, border=1, border_color='#41606A'))
            cell = f(bg_color=INPUT, border=1, border_color=LINE, num_format=form)
            for r in range(1, n + 1):
                w.write_blank(r, c, None, cell)
        if name != 'Punches':
            w.conditional_format(1, 0, n, 0, {'type': 'formula', 'criteria': f'=AND($A2<>"",COUNTIF($A$2:$A${n + 1},$A2)>1)', 'format': wb.add_format({'bg_color': '#FBE3DF', 'font_color': '#A52C1D', 'bold': True})})
        if name == 'Employees':
            w.data_validation(1, 8, n, 8, {'validate': 'list', 'source': ['Active', 'Left'], 'error_message': t['warn']})
        for c, col in enumerate(cols):
            if col[3] == QAR and name == 'Employees':
                w.data_validation(1, c, n, c, {'validate': 'decimal', 'criteria': '>=', 'value': 0})
            if col[3] == DATE:
                w.data_validation(1, c, n, c, {'validate': 'date', 'criteria': '>=', 'value': datetime.date(1970, 1, 1)})
            if col[3] == TIME:
                w.data_validation(1, c, n, c, {'validate': 'time', 'criteria': 'between', 'minimum': datetime.time(0, 0), 'maximum': datetime.time(23, 59)})
        w.freeze_panes(1, 2 if name == 'Employees' else 1); w.autofilter(0, 0, n, len(cols) - 1)
        w.set_landscape(); w.fit_to_pages(1, 0); w.repeat_rows(0)
    wb.close()
