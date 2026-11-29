import DoctorsList from "@/components/modules/Consultation/DoctorsList";
import { getAllSpecialties, getDoctors } from "@/services/doctor.services";
import { getUserInfo } from "@/services/auth.services";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";

const SPECIALTIES_FILTER_KEY = "specialties.specialty.title";
const APPOINTMENT_FEE_FILTER_KEY = "appointmentFee";

const CONSULTATION_ALLOWED_QUERY_KEYS = new Set([
    "page",
    "limit",
    "sortBy",
    "sortOrder",
    "searchTerm",
    "gender",
    SPECIALTIES_FILTER_KEY,
    `${APPOINTMENT_FEE_FILTER_KEY}[gte]`,
    `${APPOINTMENT_FEE_FILTER_KEY}[lte]`,
]);

const ConsultationPage = async ({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
    const queryParamsObjects = await searchParams;

    const normalizedQueryParams = new URLSearchParams();

    Object.keys(queryParamsObjects).forEach((key) => {
        if (!CONSULTATION_ALLOWED_QUERY_KEYS.has(key)) {
            return;
        }

        const rawValue = queryParamsObjects[key];
        if (rawValue === undefined) {
            return;
        }

        if (Array.isArray(rawValue)) {
            rawValue.forEach((value) => {
                const normalizedValue = value.trim();
                if (normalizedValue) {
                    normalizedQueryParams.append(key, normalizedValue);
                }
            });
            return;
        }

        const normalizedValue = rawValue.trim();
        if (normalizedValue) {
            normalizedQueryParams.set(key, normalizedValue);
        }
    });

    const queryString = normalizedQueryParams.toString();
    const currentUser = await getUserInfo();

    const queryClient = new QueryClient();
    // queryClient.prefetchQuery is deprecated, so we use queryClient.query instead. It will prefetch the data and store it in the cache.
    await queryClient.query({
        queryKey: ["doctors", queryString],
        queryFn: () => getDoctors(queryString),
        staleTime: 1000 * 60 * 60,
        gcTime: 1000 * 60 * 60 * 6,
    });

    await queryClient.query({
        queryKey: ["specialties"],
        queryFn: getAllSpecialties,
        staleTime: 1000 * 60 * 60 * 6,
        gcTime: 1000 * 60 * 60 * 24,
    });
    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <DoctorsList
                initialQueryString={queryString}
                isAuthenticated={Boolean(currentUser)}
                viewerRole={currentUser?.role ?? null}
            />
        </HydrationBoundary>
    );
}

export default ConsultationPage;


/**
Server (Next.js)
────────────────
1. ConsultationPage runs
2. queryClient.query() → calls getDoctors()
3. API is hit → data stored in cache
4. dehydrate() → convert cache to plain object
5. Send HTML + dehydrated state to browser

Client (Browser)
────────────────
6. HydrationBoundary receives the state
7. Puts data into the client QueryClient
8. DoctorsList mounts
9. useQuery finds the data in cache → instant render

* Prefetch in TanStack Query means fetching data ahead of time and storing it in the cache before the component that needs it actually mounts.The goal is to make the data available instantly when the user needs it, so they don’t see a loading state.
 */
