/**
 * Excel File Utility
 * Manages TestDataDump.xlsx file for storing shipment tracking IDs
 */

import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

export interface ShipmentRecord {
  ShipmentID: string;
  BagID?: string;
  ChallanID?: string;
  TripID?: string;
  PacketID?: string;
}

export class ExcelUtility {
  private filePath: string;

  constructor() {
    const dataFolder = path.join(process.cwd(), 'data');
    this.filePath = path.join(dataFolder, 'TestDataDump.xlsx');

    // Ensure data folder exists
    if (!fs.existsSync(dataFolder)) {
      fs.mkdirSync(dataFolder, { recursive: true });
      console.log(`📁 Created data folder at ${dataFolder}`);
    }
  }

  /**
   * Initialize Excel file with headers
   * Creates a new file or clears existing one
   */
  initializeExcel(): void {
    const workbook = XLSX.utils.book_new();
    // Create empty sheet with proper headers - pass empty array to json_to_sheet
    const worksheet = XLSX.utils.json_to_sheet([]);
    
    // Manually set header row
    worksheet['A1'] = { v: 'ShipmentID', t: 's' };
    worksheet['B1'] = { v: 'BagID', t: 's' };
    worksheet['C1'] = { v: 'ChallanID', t: 's' };
    worksheet['D1'] = { v: 'TripID', t: 's' };
    worksheet['E1'] = { v: 'PacketID', t: 's' };
    
    // Set the range to include headers
    worksheet['!ref'] = 'A1:E1';

    // Set column widths
    worksheet['!cols'] = [
      { wch: 25 }, // ShipmentID
      { wch: 15 }, // BagID
      { wch: 15 }, // ChallanID
      { wch: 15 }, // TripID
      { wch: 15 }, // PacketID
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Shipments');
    XLSX.writeFile(workbook, this.filePath);

    console.log(`✓ Excel file initialized at: ${this.filePath}`);
  }

  /**
   * Write tracking IDs to Excel file
   */
  async writeTrackingIds(trackingIds: string[]): Promise<void> {
    if (trackingIds.length === 0) {
      console.warn('⚠️  No tracking IDs to write');
      return;
    }

    try {
      // Create records for each tracking ID
      const records: ShipmentRecord[] = trackingIds.map((id) => ({
        ShipmentID: id,
        BagID: '',
        ChallanID: '',
        TripID: '',
        PacketID: '',
      }));

      // Create worksheet from records - json_to_sheet automatically creates headers
      const worksheet = XLSX.utils.json_to_sheet(records);

      // Set column widths
      worksheet['!cols'] = [
        { wch: 25 }, // ShipmentID
        { wch: 15 }, // BagID
        { wch: 15 }, // ChallanID
        { wch: 15 }, // TripID
        { wch: 15 }, // PacketID
      ];

      // Create workbook and add worksheet
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Shipments');
      XLSX.writeFile(workbook, this.filePath);

      console.log(
        `✓ Written ${trackingIds.length} tracking IDs to Excel file`
      );
    } catch (error) {
      console.error('✗ Error writing to Excel file:', error);
      throw error;
    }
  }

  /**
   * Get all tracking IDs from Excel file
   */
  async getTrackingIds(): Promise<string[]> {
    try {
      if (!fs.existsSync(this.filePath)) {
        return [];
      }

      const workbook = XLSX.readFile(this.filePath);
      const worksheet = workbook.Sheets['Shipments'];
      const data = XLSX.utils.sheet_to_json<ShipmentRecord>(worksheet);

      return data
        .map((record) => record.ShipmentID)
        .filter((id) => id && id !== 'ShipmentID');
    } catch (error) {
      console.error('✗ Error reading Excel file:', error);
      throw error;
    }
  }

  /**
   * Clear/reset the Excel file
   * Useful for starting fresh in each test run
   */
  clearExcel(): void {
    if (fs.existsSync(this.filePath)) {
      fs.unlinkSync(this.filePath);
      console.log(`🗑️  Cleared previous Excel file`);
    }
    this.initializeExcel();
  }

  /**
   * Get file path
   */
  getFilePath(): string {
    return this.filePath;
  }
}
