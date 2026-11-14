import { apiClient } from "@/lib/api-client"

export interface PersonRef {
  id: string
  fullName: string
}

export interface ClassItem {
  id: string
  name: string
  tutor: PersonRef
  capacity: number
  seatsTaken: number
  packageHours: number
  tutorRate: number
  studentRate?: number
  marginPerHour?: number
}

export interface ClassInput {
  name: string
  tutorId: string
  capacity: number
  packageHours: number
  studentRate: number
  tutorRate: number
}

export const classesApi = {
  list: () => apiClient.get<ClassItem[]>("/classes"),
  tutors: () => apiClient.get<PersonRef[]>("/tutors"),
  create: (input: ClassInput) => apiClient.post<ClassItem>("/classes", input),
  update: (id: string, input: Partial<ClassInput>) => apiClient.patch<ClassItem>(`/classes/${id}`, input),
}
