/**
 * Test Data Configuration
 * Centralized test data including facility IDs and other constants
 */

export const testData = {
  facilityId: 'MSDL (Meesho Delhi)',
  facilityCode: 'msdl',
  baseUrl: 'https://doha-liberaduo.elasticrun.in/admin',
  
  // Shipment Configuration
  shipmentCount: 1, // Number of shipments to generate
  apiBaseUrl: 'https://doha-liberaduo.elasticrun.in/api/method/libera_duo.facility_operation.routes.consignment.create_consignment_with_trackingid',
  apiTimeout: 100000, // API timeout in milliseconds (100 seconds)

  // Checkpoint API
  checkpointApiUrl: 'https://doha-liberaduo.elasticrun.in/api/method/libera_duo.facility_operation.routes.checkpoint.complete_checkpoint',

  // FM Associate Configuration
  fmAssignedResourceId: 'cp_automation_da_fm_msdl00120_msdl',
  fmAssignedResourceDisplayName: 'CP Automation DA FM(MSDL00120)',

  // LM Associate Configuration
  lmAssignedResourceId: 'cp_automation_da_msmm00619_msmm',
  lmAssignedResourceDisplayName: 'CP Automation DA LM(MSMM00619)',
};

export type TestData = typeof testData;
