/**
 * Shipment Service
 * Handles API calls to create consignments with tracking IDs
 */

import { testData, credentials } from '../config';

interface ShipmentPayload {
  addresses: Array<{
    address: string;
    address_type: string;
    city: string;
    country: string;
    gstn: string;
    landmark: string;
    lat_long: string;
    postal: string;
    state: string;
  }>;
  client_id: string;
  amount_to_collect: number;
  challan_number: string;
  consignee_contact_no: string;
  consignee_email_id: string;
  consignee_name: string;
  consignor_contact_no: string;
  consignor_email_id: string;
  consignor_name: string;
  delivery_charges: number;
  delivery_number: string;
  destination_city: string;
  eway_bill_number: string;
  invoice_date: string;
  invoice_number: string;
  base_amount: string;
  is_first_mile_pickup: number;
  items: Array<{
    item_count: number;
    item_id: string;
    item_name: string;
    org_id: string;
    per_unit_cost: number;
    procured_quantity: number;
  }>;
  model_sub_type: string;
  other_charge: Array<{
    amount: number;
    type_of_charge: string;
    usage: string;
  }>;
  offers_discount: number;
  order_amount: number;
  hsn_code: string;
  org_id: string;
  origin_city: string;
  packaging_charges: number;
  payment_method: string;
  promised_delivery_slot_end: number;
  promised_delivery_slot_start: number;
  promised_pickup_slot_end: number;
  promised_pickup_slot_start: number;
  reference_image_list: string[];
  return_code: string;
  shipment_qc_data: {
    qc_required: boolean;
    reference_image_list: string[];
  };
  shipments: Array<{
    actual_weight: string;
    destination_city: string;
    destination_facility_code: string;
    height: string;
    instruction: string;
    length: string;
    origin_city: string;
    promised_delivery_slot_end: number;
    promised_delivery_slot_start: number;
    promised_pickup_slot_end: number;
    promised_pickup_slot_start: number;
    shipper_ref_no: string;
    shipper_ref_secondary_id: string;
    shipping_state: string;
    weight: string;
    width: string;
  }>;
  tax_amount: number;
  trip_sheet_number: string;
  vehicle_number: string;
  ready_for_dispatch: boolean;
  is_otp_required: boolean;
  tracking_id: string;
}

export class ShipmentService {
  private readonly apiUrl: string;
  private readonly authToken: string;

  constructor() {
    this.apiUrl = testData.apiBaseUrl;
    this.authToken = 'token 20c6ab7306360af:9fd1d5a7f301a78';
  }

  /**
   * Generate tracking ID in format: AT_YYYYMMDD_HHMMSS_randomnumber
   */
  private generateTrackingId(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const randomNum = Math.floor(Math.random() * 1000);

    return `AT_${year}${month}${day}_${hours}${minutes}${seconds}_${randomNum}`;
  }

  /**
   * Get the complete shipment payload with a generated tracking ID
   */
  private getShipmentPayload(trackingId: string): ShipmentPayload {
    return {
      addresses: [
        {
          address: '58  1st block   mg road   metro station',
          address_type: 'Consignee Address',
          city: 'mumbai',
          country: 'india',
          gstn: '',
          landmark: '',
          lat_long: ', ',
          postal: '202202',
          state: 'maharashtra',
        },
        {
          address: '4  seth ji traders      capital hospital',
          address_type: 'Consignor Address',
          city: 'delhi',
          country: 'india',
          gstn: '',
          landmark: '',
          lat_long: ', ',
          postal: '201201',
          state: 'haryana',
        },
        {
          address: '4  seth ji traders      capital hospital',
          address_type: 'Shipper Address',
          city: 'delhi',
          country: 'india',
          gstn: '',
          landmark: '',
          lat_long: ', ',
          postal: '201201',
          state: 'haryana',
        },
      ],
      client_id: 'MEESHO',
      amount_to_collect: 5000.0,
      challan_number: '',
      consignee_contact_no: '9999999998',
      consignee_email_id: '',
      consignee_name: 'Customer ABC',
      consignor_contact_no: '8668377554',
      consignor_email_id: '',
      consignor_name: 'Seller ABC',
      delivery_charges: 0,
      delivery_number: '',
      destination_city: 'mumbai',
      eway_bill_number: '',
      invoice_date: '2022-03-01',
      invoice_number: 'invoiceNo',
      base_amount: '100',
      is_first_mile_pickup: 1,
      items: [
        {
          item_count: 1,
          item_id: 'sku',
          item_name: 'item description',
          org_id: 'MS',
          per_unit_cost: 100.0,
          procured_quantity: 1,
        },
      ],
      model_sub_type: 'LAAP',
      other_charge: [
        {
          amount: 0,
          type_of_charge: 'cgst',
          usage: 'add',
        },
        {
          amount: 12.04,
          type_of_charge: 'igst',
          usage: 'add',
        },
        {
          amount: 0,
          type_of_charge: 'sgst',
          usage: 'add',
        },
      ],
      offers_discount: 0,
      order_amount: 5000.0,
      hsn_code: '960001',
      org_id: 'MS',
      origin_city: 'delhi',
      packaging_charges: 0,
      payment_method: 'cod/cash',
      promised_delivery_slot_end: 1.64756115e12,
      promised_delivery_slot_start: 1.64747464e12,
      promised_pickup_slot_end: 1.64738826e12,
      promised_pickup_slot_start: 1.64730189e12,
      reference_image_list: [
        'https://images.meesho.com/images/products/398938358/pijsp_512.jpg',
      ],
      return_code: '',
      shipment_qc_data: {
        qc_required: false,
        reference_image_list: [
          'https://images.meesho.com/images/products/398938358/pijsp_512.jpg',
        ],
      },
      shipments: [
        {
          actual_weight: '0.002',
          destination_city: 'mumbai',
          destination_facility_code: '',
          height: '1',
          instruction: '',
          length: '1',
          origin_city: 'delhi',
          promised_delivery_slot_end: 1.64756115e12,
          promised_delivery_slot_start: 1.64747464e12,
          promised_pickup_slot_end: 1.64738826e12,
          promised_pickup_slot_start: 1.64730189e12,
          shipper_ref_no: '54322500_whr',
          shipper_ref_secondary_id: 'secondary_shipper_ref_no',
          shipping_state: 'Pickup',
          weight: '0.002',
          width: '1',
        },
      ],
      tax_amount: 0,
      trip_sheet_number: '',
      vehicle_number: '',
      ready_for_dispatch: true,
      is_otp_required: false,
      tracking_id: trackingId,
    };
  }

  /**
   * Create consignment with tracking ID via API
   * Returns the tracking ID if successful
   */
  async createConsignmentWithTrackingId(): Promise<string> {
    const trackingId = this.generateTrackingId();
    const payload = this.getShipmentPayload(trackingId);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(
        () => controller.abort(),
        testData.apiTimeout
      );

      const bodyJson = JSON.stringify(payload);

      // Log cURL equivalent
      console.log('\n📋 cURL Request:');
      console.log(`curl -X POST '${this.apiUrl}' \\`);
      console.log(`  -H 'Authorization: ${this.authToken}' \\`);
      console.log(`  -H 'Content-Type: application/json' \\`);
      console.log(`  -d '${bodyJson}'`);
      console.log('');

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: this.authToken,
          Accept: '*/*',
          'Content-Type': 'application/json',
        },
        body: bodyJson,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(
          `API Error: ${response.status} ${response.statusText}`
        );
      }

      const responseData = await response.json();

      // Log API response
      console.log('📥 API Response:');
      console.log(JSON.stringify(responseData, null, 2));
      console.log('');

      // Verify that consignment was created successfully
      if (
        responseData.status === 'green' &&
        responseData.message === 'consignment is created.'
      ) {
        console.log(
          `✓ Consignment created successfully with tracking ID: ${trackingId}`
        );
        return trackingId;
      } else {
        throw new Error(
          `API response indicates failure: ${
            responseData.message || 'Unknown error'
          }`
        );
      }
    } catch (error) {
      console.error(`✗ Failed to create consignment: ${error}`);
      throw error;
    }
  }

  /**
   * Create multiple consignments based on shipment count
   */
  async createMultipleConsignments(count: number): Promise<string[]> {
    const trackingIds: string[] = [];

    console.log(`\n📦 Starting creation of ${count} shipments...\n`);

    for (let i = 1; i <= count; i++) {
      try {
        console.log(`[${i}/${count}] Creating shipment...`);
        const trackingId = await this.createConsignmentWithTrackingId();
        trackingIds.push(trackingId);

        // Add slight delay between requests
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (error) {
        console.error(`[${i}/${count}] Failed to create shipment`, error);
        // Continue with next shipment even if one fails
      }
    }

    console.log(
      `\n✓ Completed! Created ${trackingIds.length}/${count} shipments\n`
    );
    return trackingIds;
  }
}
