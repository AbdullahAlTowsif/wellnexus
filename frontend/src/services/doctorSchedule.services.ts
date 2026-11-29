"use server"

import { httpClient } from "@/lib/axios/httpClient"
import {
    type ICreateDoctorSchedulePayload,
    type IDoctorSchedule,
    type IUpdateDoctorSchedulePayload,
} from "@/types/doctorSchedule.types"

export const getMyDoctorSchedules = async (queryString: string) => {
    try {
        return await httpClient.get<IDoctorSchedule[]>(
            queryString
                ? `/doctor-schedules/my-schedules?${queryString}`
                : "/doctor-schedules/my-schedules",
        )
    } catch (error) {
        console.log("Error fetching doctor schedules:", error)
        throw error
    }
}

export const createMyDoctorSchedule = async (payload: ICreateDoctorSchedulePayload) => {
    try {
        return await httpClient.post<IDoctorSchedule[]>(
            "/doctor-schedules",
            payload,
        )
    } catch (error) {
        console.log("Error creating doctor schedule:", error)
        throw error
    }
}

export const updateMyDoctorSchedule = async (payload: IUpdateDoctorSchedulePayload) => {
    try {
        return await httpClient.patch<{ count: number }>(
            "/doctor-schedules/update",
            payload,
        )
    } catch (error) {
        console.log("Error updating doctor schedule:", error)
        throw error
    }
}

export const deleteMyDoctorSchedule = async (id: string) => {
    try {
        return await httpClient.delete<null>(`/doctor-schedules/${id}`)
    } catch (error) {
        console.log("Error deleting doctor schedule:", error)
        throw error
    }
}
