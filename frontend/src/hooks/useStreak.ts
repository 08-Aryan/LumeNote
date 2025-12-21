/**
 * useStreak Hook - Manages daily check-in and streak display.
 */
import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/store';
import { usersApi } from '@/api';

const STREAK_CHECKED_KEY = 'lumenote_streak_checked_date';

interface UseStreakReturn {
    currentStreak: number;
    maxStreak: number;
    isCheckedInToday: boolean;
    isLoading: boolean;
    checkIn: () => Promise<void>;
}

export function useStreak(): UseStreakReturn {
    const [isCheckedInToday, setIsCheckedInToday] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const user = useAppStore((state) => state.user);
    const setUser = useAppStore((state) => state.setUser);

    // Check localStorage for today's check-in status
    useEffect(() => {
        const today = new Date().toDateString();
        const checkedDate = localStorage.getItem(STREAK_CHECKED_KEY);
        setIsCheckedInToday(checkedDate === today);
    }, []);

    const checkIn = useCallback(async () => {
        const today = new Date().toDateString();
        const alreadyChecked = localStorage.getItem(STREAK_CHECKED_KEY) === today;

        // Don't call API if already checked in today
        if (alreadyChecked) {
            setIsCheckedInToday(true);
            return;
        }

        setIsLoading(true);

        try {
            const response = await usersApi.checkIn();
            const { current_streak, max_streak } = response.data;

            // Update user in store
            if (user) {
                setUser({
                    ...user,
                    current_streak,
                    max_streak,
                });
            }

            // Persist check-in status for today
            localStorage.setItem(STREAK_CHECKED_KEY, today);
            setIsCheckedInToday(true);

        } catch (error) {
            console.error('Check-in failed:', error);
        } finally {
            setIsLoading(false);
        }
    }, [user, setUser]);

    return {
        currentStreak: user?.current_streak || 0,
        maxStreak: user?.max_streak || 0,
        isCheckedInToday,
        isLoading,
        checkIn,
    };
}
