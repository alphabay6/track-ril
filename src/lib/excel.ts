import ExcelJS from 'exceljs';
import { SaleEntry, Target } from '@/types';
import { formatDate, formatDay, formatCurrency, calculatePercentage, getCurrentIST, getWeekRange, getMonthRange, parseISTDate, getISTDateString } from './utils';

export async function generateSalesReport(params: {
  staffName: string;
  employeeId: string;
  storeName?: string;
  dateFrom: string;
  dateTo: string;
  salesEntries: SaleEntry[];
  targets: Target[];
  includeDeleted?: boolean;
}): Promise<Buffer> {
  const { staffName, employeeId, storeName, dateFrom, dateTo, salesEntries, targets } = params;

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Reliance Digital';
  workbook.created = getCurrentIST();

  // 1. Summary Sheet
  const summarySheet = workbook.addWorksheet('Summary');

  // Top Section
  summarySheet.addRow(['Staff Name', staffName]);
  summarySheet.addRow(['Employee ID', employeeId]);
  summarySheet.addRow(['Store', storeName || 'N/A']);
  summarySheet.addRow(['Date Range', `${formatDate(dateFrom)} to ${formatDate(dateTo)}`]);
  summarySheet.addRow(['Generated At', getCurrentIST().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })]);
  summarySheet.addRow([]);

  // Daily Header
  const summaryHeaders = [
    'Date', 'Day',
    'Value Target', 'Value Achieved', 'Value %',
    'Phone Target', 'Phone Achieved', 'Phone %',
    'RCP Target', 'RCP Achieved', 'RCP %',
    'Attach Target', 'Attach Achieved', 'Attach %',
    'GR Target', 'GR Achieved', 'GR %',
    'Lead Target', 'Lead Achieved', 'Lead %',
    'NOB Target', 'NOB Achieved', 'NOB %'
  ];
  
  const headerRow = summarySheet.addRow(summaryHeaders);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  summarySheet.views = [{ state: 'frozen', ySplit: 7 }];

  // Helper function to extract targets
  const getTarget = (type: string, period: string, date: string) => {
    const t = targets.find(t => 
      t.target_type === type && 
      t.period_type === period &&
      t.effective_from <= date &&
      (!t.effective_to || t.effective_to >= date)
    );
    return t ? t.target_value : 0;
  };

  // Unique dates from range
  let currentDate = parseISTDate(dateFrom);
  const endDate = parseISTDate(dateTo);
  
  while (currentDate <= endDate) {
    const dStr = getISTDateString(currentDate);
    const daySales = salesEntries.filter(s => s.sale_date === dStr);
    
    const valueAchieved = daySales.reduce((sum, s) => sum + s.total_amount, 0);
    const phoneAchieved = daySales.filter(s => s.has_phone).length;
    const rcpAchieved = daySales.filter(s => s.has_rcp).length;
    const attachAchieved = daySales.filter(s => s.has_attach).length;
    const grAchieved = daySales.reduce((sum, s) => sum + s.gr_value, 0);
    const leadAchieved = daySales.reduce((sum, s) => sum + s.leads_count, 0);
    
    const nobs = new Set(daySales.map(s => `${s.pos_no}-${s.bill_no}`));
    const nobAchieved = nobs.size;

    const vTarget = getTarget('VALUE', 'DAILY', dStr);
    const pTarget = getTarget('PHONE', 'DAILY', dStr);
    const rTarget = getTarget('RCP', 'DAILY', dStr);
    const aTarget = getTarget('ATTACH', 'DAILY', dStr);
    const gTarget = getTarget('GR', 'DAILY', dStr);
    const lTarget = getTarget('LEAD', 'DAILY', dStr);
    const nTarget = getTarget('NOB', 'DAILY', dStr);

    const row = summarySheet.addRow([
      formatDate(dStr), formatDay(dStr),
      vTarget, valueAchieved, calculatePercentage(valueAchieved, vTarget) ?? 'NA',
      pTarget, phoneAchieved, calculatePercentage(phoneAchieved, pTarget) ?? 'NA',
      rTarget, rcpAchieved, calculatePercentage(rcpAchieved, rTarget) ?? 'NA',
      aTarget, attachAchieved, calculatePercentage(attachAchieved, aTarget) ?? 'NA',
      gTarget, grAchieved, calculatePercentage(grAchieved, gTarget) ?? 'NA',
      lTarget, leadAchieved, calculatePercentage(leadAchieved, lTarget) ?? 'NA',
      nTarget, nobAchieved, calculatePercentage(nobAchieved, nTarget) ?? 'NA',
    ]);
    
    // Formatting currency cells
    row.getCell(3).numFmt = '₹#,##0.00';
    row.getCell(4).numFmt = '₹#,##0.00';
    row.getCell(15).numFmt = '₹#,##0.00';
    row.getCell(16).numFmt = '₹#,##0.00';

    currentDate.setDate(currentDate.getDate() + 1);
  }

  // 2. Movement Sheet
  const movementSheet = workbook.addWorksheet('Movement');
  const movementHeaders = [
    'Transaction ID', 'Date', 'Day', 'Employee ID', 'Staff Name', 'Store',
    'Sale Type', 'Phone Brand', 'Phone Model', 'EAN', 'IMEI', 'Attach Type',
    'RCP Plan', 'RCP Amount', 'POS No', 'Bill No', 'Total Amount', 'GR Value',
    'Leads Count', 'Status', 'Created At'
  ];

  const movHeaderRow = movementSheet.addRow(movementHeaders);
  movHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  movHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  movementSheet.views = [{ state: 'frozen', ySplit: 1 }];

  salesEntries.forEach(s => {
    const row = movementSheet.addRow([
      s.transaction_id,
      formatDate(s.sale_date),
      formatDay(s.sale_date),
      employeeId,
      staffName,
      storeName || 'NA',
      s.primary_type,
      'NA', // Need joins to populate brand/model/ean/plan
      'NA',
      'NA',
      s.imei || 'NA',
      s.attach_type || 'NA',
      'NA', // RCP Plan name
      'NA', // RCP Amount
      s.pos_no,
      s.bill_no,
      s.total_amount,
      s.gr_value,
      s.leads_count,
      s.status,
      formatDate(s.created_at)
    ]);
    
    row.getCell(17).numFmt = '₹#,##0.00'; // Total Amount
    row.getCell(18).numFmt = '₹#,##0.00'; // GR Value
  });

  // Apply borders and auto-fit to all sheets
  workbook.eachSheet((sheet) => {
    sheet.columns.forEach((column) => {
      let maxLength = 0;
      column.eachCell?.({ includeEmpty: true }, (cell) => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) maxLength = columnLength;
        
        // Apply thin borders
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });
      column.width = maxLength < 10 ? 10 : maxLength + 2;
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
