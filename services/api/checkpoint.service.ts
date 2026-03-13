/**
 * Checkpoint Service
 * Handles API calls to complete checkpoints (PI, PU, AR, etc.)
 * Scalable design — add new checkpoint wrappers as needed.
 */

import { testData, credentials } from '../../config';

export type CheckpointCode = 'PI' | 'PU' | 'AR' | 'DL' | 'RTO' | string;

interface CheckpointPayload {
  tracking_id: string;
  checkpoint_code: CheckpointCode;
  resource_id: string;
  scan_time: string;
  user_id: string;
}

interface CheckpointResponse {
  trackingId: string;
  success: boolean;
  message?: string;
  response?: unknown;
  error?: string;
}

export class CheckpointService {
  private readonly apiUrl: string;
  private readonly authToken: string;
  private readonly userId: string;

  constructor() {
    this.apiUrl = testData.checkpointApiUrl;
    this.authToken = 'token 20c6ab7306360af:9fd1d5a7f301a78';
    this.userId = credentials.doha.username;
  }

  /**
   * Generate current scan_time in ISO format: YYYY-MM-DD HH:MM:SS
   */
  private generateScanTime(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  }

  /**
   * Complete a single checkpoint for one tracking ID
   */
  async completeCheckpoint(
    trackingId: string,
    checkpointCode: CheckpointCode,
    resourceId: string,
  ): Promise<CheckpointResponse> {
    const payload: CheckpointPayload = {
      tracking_id: trackingId,
      checkpoint_code: checkpointCode,
      resource_id: resourceId,
      scan_time: this.generateScanTime(),
      user_id: this.userId,
    };

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), testData.apiTimeout);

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
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(`Non-JSON response (${response.status}): content-type=${contentType}`);
      }

      const responseData = await response.json();

      // Log API response
      console.log(`📥 Checkpoint [${checkpointCode}] Response for ${trackingId}:`);
      console.log(JSON.stringify(responseData, null, 2));
      console.log('');

      // Validate response body
      // Top-level: status "green" or "grey" with message "Success" are both valid
      // Nested data[0]: status "green" with message "checkpoint is allowed."
      const status = responseData?.status;
      const message = responseData?.message;
      const nestedStatus = responseData?.data?.[0]?.status;
      const nestedMessage = responseData?.data?.[0]?.message;

      const isSuccess =
        status === 'green' ||
        (status === 'grey' && message === 'Success') ||
        nestedStatus === 'green';

      if (!isSuccess) {
        throw new Error(`Checkpoint [${checkpointCode}] rejected: status="${status}", message="${message}"`);
      }

      const displayMsg = nestedMessage || message;
      console.log(`✓ Checkpoint [${checkpointCode}] completed for ${trackingId} — "${displayMsg}"`);
      return { trackingId, success: true, message: displayMsg, response: responseData };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error(`✗ Checkpoint [${checkpointCode}] failed for ${trackingId}: ${errMsg}`);
      return { trackingId, success: false, error: errMsg };
    }
  }

  /**
   * Complete a checkpoint for multiple tracking IDs
   */
  async completeCheckpointForAll(
    trackingIds: string[],
    checkpointCode: CheckpointCode,
    resourceId: string,
    retries = 5,
    retryDelayMs = 10000,
  ): Promise<CheckpointResponse[]> {
    const results: CheckpointResponse[] = [];

    console.log(`\n🔄 Starting [${checkpointCode}] for ${trackingIds.length} tracking IDs...\n`);

    for (let i = 0; i < trackingIds.length; i++) {
      let result: CheckpointResponse | undefined;

      for (let attempt = 1; attempt <= retries; attempt++) {
        console.log(`[${i + 1}/${trackingIds.length}] Processing ${checkpointCode} (attempt ${attempt}/${retries})...`);
        result = await this.completeCheckpoint(trackingIds[i], checkpointCode, resourceId);

        if (result.success) break;

        if (attempt < retries) {
          console.log(`⏳ Retrying in ${retryDelayMs / 1000}s...`);
          await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
        }
      }

      results.push(result!);

      // Small delay between tracking IDs
      if (i < trackingIds.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    const passed = results.filter((r) => r.success).length;
    console.log(`\n✓ [${checkpointCode}] Complete: ${passed}/${trackingIds.length} succeeded\n`);
    return results;
  }

  // ──────────────────────────────────────────────
  // Convenience wrappers — add new checkpoints here
  // ──────────────────────────────────────────────

  /** Pickup Initiated (PI) — FM resource */
  async pickupInitiated(trackingIds: string[], resourceId = testData.fmAssignedResourceId) {
    return this.completeCheckpointForAll(trackingIds, 'PI', resourceId);
  }

  /** Pickup Completed (PU) — FM resource */
  async pickupCompleted(trackingIds: string[], resourceId = testData.fmAssignedResourceId) {
    return this.completeCheckpointForAll(trackingIds, 'PU', resourceId);
  }

  /** Arrival (AR) — FM resource */
  async arrival(trackingIds: string[], resourceId = testData.fmAssignedResourceId) {
    return this.completeCheckpointForAll(trackingIds, 'AR', resourceId);
  }
}
