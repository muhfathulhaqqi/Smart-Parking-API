/**
 * Stress Test - 1000 slot updates
 * Simulasi: 1000 ESP32 devices mengirim update status secara bersamaan
 */

const API_BASE = 'http://localhost:3000/api/v1';
const TOTAL_UPDATES = 1000;
const CONCURRENT_REQUESTS = 50; // Simultaneous requests

let successCount = 0;
let errorCount = 0;
let totalTime = 0;

async function stressTest() {
  console.log(`
╔════════════════════════════════════════════╗
║      🚗 STRESS TEST: 1000 Slot Updates     ║
╠════════════════════════════════════════════╣
║  Total updates: ${TOTAL_UPDATES}
║  Concurrent: ${CONCURRENT_REQUESTS}
║  Rate: ${(TOTAL_UPDATES / CONCURRENT_REQUESTS).toFixed(0)} batches
╚════════════════════════════════════════════╝
  `);

  const startTime = Date.now();
  const slotIds = await getSlotIds();

  // Create update tasks
  const tasks = [];
  for (let i = 1; i <= TOTAL_UPDATES; i++) {
    const slotId = slotIds[(i - 1) % slotIds.length];
    const status = Math.random() > 0.5 ? 'occupied' : 'free';
    
    const task = updateSlot(slotId, status, `ESP32-${String(i).padStart(4, '0')}`);
    tasks.push(task);

    // Add concurrency control
    if (tasks.length >= CONCURRENT_REQUESTS) {
      await Promise.allSettled(tasks);
      tasks.length = 0;
      
      // Progress indicator
      const progress = Math.min(i, TOTAL_UPDATES);
      const progressBar = generateProgressBar(progress, TOTAL_UPDATES);
      process.stdout.write(`\r${progressBar} ${progress}/${TOTAL_UPDATES}`);
    }
  }

  // Final batch
  if (tasks.length > 0) {
    await Promise.allSettled(tasks);
  }

  totalTime = Date.now() - startTime;

  printResults();
}

async function updateSlot(slotId, status, deviceId) {
  try {
    const response = await fetch(`${API_BASE}/slots/${slotId}/update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: status,
        deviceId: deviceId,
        batteryLevel: Math.floor(Math.random() * 50) + 50,
      }),
      signal: AbortSignal.timeout(5000),
    });
    const responseBody = await response.text();
    const data = responseBody ? JSON.parse(responseBody) : {};

    if (response.status === 200 && data.success && data.data) {
      successCount++;
    } else {
      errorCount++;
    }
  } catch (error) {
    errorCount++;
    if (Math.random() < 0.01) { // Log 1% of errors
      console.error(`\nError updating slot ${slotId}:`, error.message);
    }
  }
}

async function getSlotIds() {
  const response = await fetch(`${API_BASE}/slots`);
  const result = await response.json();

  if (!response.ok || !result.success || !Array.isArray(result.data) || result.data.length === 0) {
    throw new Error('Tidak ada slot parkir dari API. Pastikan Docker/API dan database sudah berjalan.');
  }

  return result.data.map((slot) => slot.id);
}

function generateProgressBar(current, total) {
  const barLength = 30;
  const filledLength = Math.floor((current / total) * barLength);
  const emptyLength = barLength - filledLength;
  
  const filledBar = '█'.repeat(filledLength);
  const emptyBar = '░'.repeat(emptyLength);
  
  const percentage = ((current / total) * 100).toFixed(1);
  
  return `[${filledBar}${emptyBar}] ${percentage}%`;
}

function printResults() {
  const throughput = (successCount / (totalTime / 1000)).toFixed(2);
  const avgResponseTime = (totalTime / TOTAL_UPDATES).toFixed(2);
  const errorRate = ((errorCount / TOTAL_UPDATES) * 100).toFixed(2);

  console.log(`

╔════════════════════════════════════════════╗
║           📊 TEST RESULTS 📊              ║
╠════════════════════════════════════════════╣
║  ✓ Success: ${successCount.toString().padStart(6)}
║  ✗ Errors: ${errorCount.toString().padStart(7)}
║  Error Rate: ${errorRate}%
║  Total Time: ${(totalTime / 1000).toFixed(2)}s
║  Throughput: ${throughput} req/s
║  Avg Response: ${avgResponseTime}ms
╚════════════════════════════════════════════╝
  `);

  // Performance rating
  if (throughput > 100) {
    console.log('🌟 EXCELLENT: >100 req/s');
  } else if (throughput > 50) {
    console.log('✓ GOOD: 50-100 req/s');
  } else if (throughput > 20) {
    console.log('⚠️  ACCEPTABLE: 20-50 req/s');
  } else {
    console.log('✗ POOR: <20 req/s');
  }
}

// Run test if called directly
if (require.main === module) {
  stressTest().catch(console.error);
}

module.exports = stressTest;
