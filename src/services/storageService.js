/**
 * IndexedDB Storage Service
 * Handles all local storage operations for the fitness dashboard
 */

const DB_NAME = 'FitnessDashboardDB';
const DB_VERSION = 4; // Incremented to allow multiple workout entries per day
const STORES = {
  DAILY_STATS: 'dailyStats',
  SETTINGS: 'settings',
  WORKOUT_TEMPLATES: 'workoutTemplates',
  WORKOUT_HISTORY: 'workoutHistory',
};

let db = null;

/**
 * Initialize IndexedDB
 * @returns {Promise<IDBDatabase>}
 */
export const initDB = () => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to open IndexedDB: ${error.name} - ${error.message}`));
    };

    request.onsuccess = (event) => {
      db = event.target.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      const oldVersion = event.oldVersion;

      // Create DailyStats store
      if (!database.objectStoreNames.contains(STORES.DAILY_STATS)) {
        const dailyStatsStore = database.createObjectStore(STORES.DAILY_STATS, {
          keyPath: 'id',
        });
        dailyStatsStore.createIndex('date', 'date', { unique: true });
      }

      // Create Settings store
      if (!database.objectStoreNames.contains(STORES.SETTINGS)) {
        database.createObjectStore(STORES.SETTINGS, {
          keyPath: 'key',
        });
      }

      // Create WorkoutTemplates store
      if (!database.objectStoreNames.contains(STORES.WORKOUT_TEMPLATES)) {
        const workoutTemplatesStore = database.createObjectStore(STORES.WORKOUT_TEMPLATES, {
          keyPath: 'id',
        });
        workoutTemplatesStore.createIndex('dayOfWeek', 'dayOfWeek', { unique: true });
      }

      // Create or upgrade WorkoutHistory store
      if (!database.objectStoreNames.contains(STORES.WORKOUT_HISTORY)) {
        const workoutHistoryStore = database.createObjectStore(STORES.WORKOUT_HISTORY, {
          keyPath: 'id',
        });
        workoutHistoryStore.createIndex('date', 'date', { unique: false });
      } else if (oldVersion < 3) {
        // Upgrade: Remove old unique constraint on date index
        const workoutHistoryStore = event.target.transaction.objectStore(STORES.WORKOUT_HISTORY);
        if (workoutHistoryStore.indexNames.contains('date')) {
          workoutHistoryStore.deleteIndex('date');
        }
        workoutHistoryStore.createIndex('date', 'date', { unique: false });
      }
    };
  });
};

/**
 * Get database instance
 * @returns {Promise<IDBDatabase>}
 */
export const getDB = async () => {
  if (!db) {
    await initDB();
  }
  return db;
};

// ==================== DailyStats Operations ====================

/**
 * Save daily stats to IndexedDB
 * @param {Object} stats - DailyStats object
 * @returns {Promise<Object>}
 */
export const saveDailyStats = async (stats) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.DAILY_STATS], 'readwrite');
    const store = transaction.objectStore(STORES.DAILY_STATS);
    const request = store.put(stats);

    request.onsuccess = () => {
      resolve(stats);
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to save daily stats: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Get all daily stats from IndexedDB
 * @returns {Promise<Array>}
 */
export const getAllDailyStats = async () => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.DAILY_STATS], 'readonly');
    const store = transaction.objectStore(STORES.DAILY_STATS);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result || []);
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to get daily stats: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Get daily stats by date
 * @param {string} date - Date string (YYYY-MM-DD)
 * @returns {Promise<Object|null>}
 */
export const getDailyStatsByDate = async (date) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.DAILY_STATS], 'readonly');
    const store = transaction.objectStore(STORES.DAILY_STATS);
    const index = store.index('date');
    const request = index.get(date);

    request.onsuccess = () => {
      resolve(request.result || null);
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to get daily stats by date: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Delete daily stats by ID
 * @param {string} id - Stats ID
 * @returns {Promise<void>}
 */
export const deleteDailyStats = async (id) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.DAILY_STATS], 'readwrite');
    const store = transaction.objectStore(STORES.DAILY_STATS);
    const request = store.delete(id);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to delete daily stats: ${error.name} - ${error.message}`));
    };
  });
};

// ==================== Settings Operations ====================

/**
 * Save setting to IndexedDB
 * @param {string} key - Setting key
 * @param {*} value - Setting value
 * @returns {Promise<void>}
 */
export const saveSetting = async (key, value) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.SETTINGS], 'readwrite');
    const store = transaction.objectStore(STORES.SETTINGS);
    const request = store.put({ key, value });

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to save setting: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Get setting from IndexedDB
 * @param {string} key - Setting key
 * @param {*} defaultValue - Default value if not found
 * @returns {Promise<*>}
 */
export const getSetting = async (key, defaultValue = null) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.SETTINGS], 'readonly');
    const store = transaction.objectStore(STORES.SETTINGS);
    const request = store.get(key);

    request.onsuccess = () => {
      if (request.result) {
        resolve(request.result.value);
      } else {
        resolve(defaultValue);
      }
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to get setting: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Get all settings from IndexedDB
 * @returns {Promise<Object>}
 */
export const getAllSettings = async () => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.SETTINGS], 'readonly');
    const store = transaction.objectStore(STORES.SETTINGS);
    const request = store.getAll();

    request.onsuccess = () => {
      const settings = {};
      if (request.result) {
        request.result.forEach((item) => {
          settings[item.key] = item.value;
        });
      }
      resolve(settings);
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to get settings: ${error.name} - ${error.message}`));
    };
  });
};

// ==================== WorkoutTemplate Operations ====================

/**
 * Save workout template to IndexedDB
 * @param {Object} template - WorkoutTemplate object
 * @returns {Promise<Object>}
 */
export const saveWorkoutTemplate = async (template) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.WORKOUT_TEMPLATES], 'readwrite');
    const store = transaction.objectStore(STORES.WORKOUT_TEMPLATES);
    const request = store.put(template);

    request.onsuccess = () => {
      resolve(template);
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to save workout template: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Get all workout templates from IndexedDB
 * @returns {Promise<Array>}
 */
export const getAllWorkoutTemplates = async () => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.WORKOUT_TEMPLATES], 'readonly');
    const store = transaction.objectStore(STORES.WORKOUT_TEMPLATES);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result || []);
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to get workout templates: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Get workout template by day of week
 * @param {string} dayOfWeek - Day name (e.g., 'Monday')
 * @returns {Promise<Object|null>}
 */
export const getWorkoutTemplateByDay = async (dayOfWeek) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.WORKOUT_TEMPLATES], 'readonly');
    const store = transaction.objectStore(STORES.WORKOUT_TEMPLATES);
    const index = store.index('dayOfWeek');
    const request = index.get(dayOfWeek);

    request.onsuccess = () => {
      resolve(request.result || null);
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to get workout template by day: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Delete workout template by ID
 * @param {string} id - Template ID
 * @returns {Promise<void>}
 */
export const deleteWorkoutTemplate = async (id) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.WORKOUT_TEMPLATES], 'readwrite');
    const store = transaction.objectStore(STORES.WORKOUT_TEMPLATES);
    const request = store.delete(id);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to delete workout template: ${error.name} - ${error.message}`));
    };
  });
};

// ==================== WorkoutHistory Operations ====================

/**
 * Save workout history to IndexedDB
 * @param {Object} history - WorkoutHistory object
 * @returns {Promise<Object>}
 */
export const saveWorkoutHistory = async (history) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.WORKOUT_HISTORY], 'readwrite');
    const store = transaction.objectStore(STORES.WORKOUT_HISTORY);
    const request = store.put(history);

    request.onsuccess = () => {
      resolve(history);
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to save workout history: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Get all workout history from IndexedDB
 * @returns {Promise<Array>}
 */
export const getAllWorkoutHistory = async () => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.WORKOUT_HISTORY], 'readonly');
    const store = transaction.objectStore(STORES.WORKOUT_HISTORY);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result || []);
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to get workout history: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Get workout history by date
 * @param {string} date - Date string (YYYY-MM-DD)
 * @returns {Promise<Object|null>}
 */
export const getWorkoutHistoryByDate = async (date) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.WORKOUT_HISTORY], 'readonly');
    const store = transaction.objectStore(STORES.WORKOUT_HISTORY);
    const index = store.index('date');
    const request = index.get(date);

    request.onsuccess = () => {
      resolve(request.result || null);
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to get workout history by date: ${error.name} - ${error.message}`));
    };
  });
};

/**
 * Delete workout history by ID
 * @param {string} id - History ID
 * @returns {Promise<void>}
 */
export const deleteWorkoutHistory = async (id) => {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORES.WORKOUT_HISTORY], 'readwrite');
    const store = transaction.objectStore(STORES.WORKOUT_HISTORY);
    const request = store.delete(id);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = (event) => {
      const error = event.target.error;
      reject(new Error(`Failed to delete workout history: ${error.name} - ${error.message}`));
    };
  });
};

export default {
  initDB,
  getDB,
  saveDailyStats,
  getAllDailyStats,
  getDailyStatsByDate,
  deleteDailyStats,
  saveSetting,
  getSetting,
  getAllSettings,
  saveWorkoutTemplate,
  getAllWorkoutTemplates,
  getWorkoutTemplateByDay,
  deleteWorkoutTemplate,
  saveWorkoutHistory,
  getAllWorkoutHistory,
  getWorkoutHistoryByDate,
  deleteWorkoutHistory,
};
