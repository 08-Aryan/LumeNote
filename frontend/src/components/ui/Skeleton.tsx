/**
 * Skeleton Loader Component - For loading states
 */
import { memo } from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps {
    className?: string;
}

export const Skeleton = memo(({ className }: SkeletonProps) => (
    <div className={cn("animate-pulse bg-muted rounded", className)} />
));
Skeleton.displayName = 'Skeleton';

/**
 * Summary Skeleton - Loading state for Lume Summary
 */
export const SummarySkeleton = memo(() => (
    <div className="h-full p-8 max-w-3xl mx-auto space-y-6">
        {/* Title skeleton */}
        <Skeleton className="h-10 w-3/4" />

        {/* Section 1 */}
        <div className="space-y-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
        </div>

        {/* Section 2 */}
        <div className="space-y-3">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
        </div>

        {/* Section 3 */}
        <div className="space-y-3">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-20 w-full" />
        </div>
    </div>
));
SummarySkeleton.displayName = 'SummarySkeleton';

export default Skeleton;
