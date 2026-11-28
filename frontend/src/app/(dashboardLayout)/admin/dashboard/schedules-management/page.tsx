import SchedulesTable from "@/components/modules/Admin/SchedulesManagement/SchedulesTable"
import { getSchedules } from "@/services/schedule.services"
import { HydrationBoundary, QueryClient, dehydrate } from "@tanstack/react-query"
import { connection } from "next/server"

const SchedulesManagementPage = async ({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) => {
    await connection();
    const queryParamsObjects = await searchParams

    const queryString = Object.keys(queryParamsObjects)
        .map((key) => {
            const value = queryParamsObjects[key]

            if (value === undefined) {
                return ""
            }

            if (Array.isArray(value)) {
                return value
                    .map((item) => `${encodeURIComponent(key)}=${encodeURIComponent(item)}`)
                    .join("&")
            }

            return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
        })
        .filter(Boolean)
        .join("&")

    const queryClient = new QueryClient()

    await queryClient.query({
        queryKey: ["schedules", queryString],
        queryFn: () => getSchedules(queryString),
        staleTime: 1000 * 60 * 60,
        gcTime: 1000 * 60 * 60 * 6,
    })

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <SchedulesTable initialQueryString={queryString} />
        </HydrationBoundary>
    )
}

export default SchedulesManagementPage;
