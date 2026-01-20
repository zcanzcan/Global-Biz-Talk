const API_LIMIT_KEY = 'global_biz_talk_api_count';
const LAST_RESET_KEY = 'global_biz_talk_last_reset';
const DAILY_LIMIT = 50;

const getTodayString = () => new Date().toISOString().split('T')[0];

const checkReset = () => {
    const lastReset = localStorage.getItem(LAST_RESET_KEY);
    const today = getTodayString();

    if (lastReset !== today) {
        localStorage.setItem(LAST_RESET_KEY, today);
        localStorage.setItem(API_LIMIT_KEY, '0');
    }
};

export const checkApiLimit = (): boolean => {
    checkReset();
    const current = parseInt(localStorage.getItem(API_LIMIT_KEY) || '0', 10);
    return current < DAILY_LIMIT;
};

export const isHardStopped = (): boolean => {
    checkReset();
    const current = parseInt(localStorage.getItem(API_LIMIT_KEY) || '0', 10);
    return current >= DAILY_LIMIT;
};

export const incrementApiCount = (): void => {
    checkReset();
    const current = parseInt(localStorage.getItem(API_LIMIT_KEY) || '0', 10);
    localStorage.setItem(API_LIMIT_KEY, (current + 1).toString());
};

export const getApiUsage = (): { current: number; limit: number; percentage: number } => {
    checkReset();
    const current = parseInt(localStorage.getItem(API_LIMIT_KEY) || '0', 10);
    const percentage = (current / DAILY_LIMIT) * 100;
    return { current, limit: DAILY_LIMIT, percentage };
};
