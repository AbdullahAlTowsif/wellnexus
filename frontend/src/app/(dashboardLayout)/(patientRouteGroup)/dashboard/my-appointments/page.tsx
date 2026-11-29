import PatientAppointmentsList from "@/components/modules/Patient/Appointments/PatientAppointmentsList"
import { LoadingScreen } from "@/components/shared/LoadingScreen"
import { confirmAppointmentPayment, getMyAppointments } from "@/services/appointment.services"
import { connection } from "next/server"
import { Suspense } from "react"

const getFeedbackState = (status?: string, error?: string, paymentVerified = false) => {
    if (error === "payment_cancelled") {
        return {
            type: "error" as const,
            message: "Payment was cancelled. Your appointment is still saved and you can pay again anytime.",
        }
    }

    if (status === "pay_later_booked") {
        return {
            type: "success" as const,
            message: "Appointment booked successfully with pay later.",
        }
    }

    if (status === "payment_success" && paymentVerified) {
        return {
            type: "success" as const,
            message: "Payment completed successfully. Your appointment is confirmed.",
        }
    }

    return null
}

interface MyAppointmentsPageProps {
    searchParams: Promise<{ status?: string; error?: string; session_id?: string }>
}

const MyAppointmentsPageContent = async ({
    searchParams,
}: MyAppointmentsPageProps) => {
    await connection();
    const params = await searchParams
    let paymentVerified = false
    if (params.session_id) {
        await confirmAppointmentPayment(params.session_id)
        paymentVerified = true
    }

    const response = await getMyAppointments()
    const feedback = getFeedbackState(params.status, params.error, paymentVerified)

    return (
        <PatientAppointmentsList
            appointments={response.data}
            feedbackType={feedback?.type}
            feedbackMessage={feedback?.message}
        />
    )
}

const MyAppointmentsPage = ({ searchParams }: MyAppointmentsPageProps) => (
    <Suspense fallback={<LoadingScreen label="Loading appointments" fullScreen={false} />}>
        <MyAppointmentsPageContent searchParams={searchParams} />
    </Suspense>
)

export default MyAppointmentsPage;
