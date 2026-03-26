import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

/** Skeleton for a stat KPI card (icon top-right, big number, subtitle) */
export function StatCardSkeleton() {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-4 rounded-full" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-8 w-20 mb-1" />
                <Skeleton className="h-3 w-40" />
            </CardContent>
        </Card>
    )
}

/** Skeleton for a row in a list (avatar-like circle + two text lines + right chip) */
export function ListRowSkeleton() {
    return (
        <div className="flex items-center gap-4 p-4 border rounded-lg">
            <Skeleton className="h-9 w-9 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
        </div>
    )
}

/** Skeleton for a conversation row in the messages panel */
export function ConvRowSkeleton() {
    return (
        <div className="flex items-center gap-3 px-4 py-3 border-b">
            <Skeleton className="h-10 w-10 rounded-full shrink-0" />
            <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-3 w-40" />
            </div>
            <Skeleton className="h-3 w-8" />
        </div>
    )
}

/** Skeleton for an activity feed item */
export function ActivityItemSkeleton() {
    return (
        <div className="flex items-center gap-4">
            <Skeleton className="h-2 w-2 rounded-full shrink-0" />
            <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
            </div>
        </div>
    )
}

/** Skeleton for a document / file row */
export function DocRowSkeleton() {
    return (
        <div className="flex items-center gap-4 p-4 border rounded-lg">
            <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
            <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-52" />
                <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-7 w-7 rounded" />
        </div>
    )
}

/** Skeleton for a team member row */
export function MemberRowSkeleton() {
    return (
        <div className="flex items-center gap-4 px-4 py-3 border rounded-xl">
            <Skeleton className="h-9 w-9 rounded-full shrink-0" />
            <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-44" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-8 w-8 rounded" />
        </div>
    )
}

/** Skeleton for a template or broadcast card */
export function CardSkeleton({ lines = 2 }: { lines?: number }) {
    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                </div>
            </CardHeader>
            <CardContent className="space-y-2">
                {Array.from({ length: lines }).map((_, i) => (
                    <Skeleton key={i} className={`h-3 ${i === lines - 1 ? "w-3/5" : "w-full"}`} />
                ))}
                <div className="flex gap-2 mt-3">
                    <Skeleton className="h-7 w-16 rounded" />
                    <Skeleton className="h-7 w-16 rounded" />
                </div>
            </CardContent>
        </Card>
    )
}

/** Skeleton for a flow list item */
export function FlowRowSkeleton() {
    return (
        <div className="flex items-center gap-4 p-4 rounded-xl border">
            <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
            <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-56" />
            </div>
            <Skeleton className="h-5 w-14 rounded-full" />
            <Skeleton className="h-8 w-8 rounded" />
        </div>
    )
}
