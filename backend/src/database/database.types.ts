
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "class_pricing": {
                  Row: {
                    "class_id": string,"student_rate": number
                  }
                  ComputedFields: never
                  Insert: {
                    "class_id": string,"student_rate": number
                  }
                  Update: {
                    "class_id"?: string,"student_rate"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "class_pricing_class_id_fkey"
      columns: ["class_id"]
isOneToOne: true
      referencedRelation: "class_catalogue"
      referencedColumns: ["class_id"]
    },{
      foreignKeyName: "class_pricing_class_id_fkey"
      columns: ["class_id"]
isOneToOne: true
      referencedRelation: "class_financials"
      referencedColumns: ["class_id"]
    },{
      foreignKeyName: "class_pricing_class_id_fkey"
      columns: ["class_id"]
isOneToOne: true
      referencedRelation: "classes"
      referencedColumns: ["id"]
    }
                  ]
                },"classes": {
                  Row: {
                    "capacity": number,"created_at": string,"id": string,"name": string,"package_hours": number,"tutor_id": string,"tutor_rate": number
                  }
                  ComputedFields: never
                  Insert: {
                    "capacity": number,"created_at"?: string,"id"?: string,"name": string,"package_hours": number,"tutor_id": string,"tutor_rate": number
                  }
                  Update: {
                    "capacity"?: number,"created_at"?: string,"id"?: string,"name"?: string,"package_hours"?: number,"tutor_id"?: string,"tutor_rate"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "classes_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"enrollments": {
                  Row: {
                    "class_id": string,"created_at": string,"id": string,"status": Database["public"]['Enums']["enrollment_status"],"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "class_id": string,"created_at"?: string,"id"?: string,"status"?: Database["public"]['Enums']["enrollment_status"],"student_id": string
                  }
                  Update: {
                    "class_id"?: string,"created_at"?: string,"id"?: string,"status"?: Database["public"]['Enums']["enrollment_status"],"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "enrollments_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "class_catalogue"
      referencedColumns: ["class_id"]
    },{
      foreignKeyName: "enrollments_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "class_financials"
      referencedColumns: ["class_id"]
    },{
      foreignKeyName: "enrollments_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "enrollments_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"invoices": {
                  Row: {
                    "amount": number | null,"created_at": string,"enrollment_id": string,"hours": number,"id": string,"number": number,"paid_at": string | null,"paid_by": string | null,"rate_snapshot": number,"status": Database["public"]['Enums']["invoice_status"],"void_reason": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount"?: never,"created_at"?: string,"enrollment_id": string,"hours": number,"id"?: string,"number"?: never,"paid_at"?: string | null,"paid_by"?: string | null,"rate_snapshot": number,"status"?: Database["public"]['Enums']["invoice_status"],"void_reason"?: string | null
                  }
                  Update: {
                    "amount"?: never,"created_at"?: string,"enrollment_id"?: string,"hours"?: number,"id"?: string,"number"?: never,"paid_at"?: string | null,"paid_by"?: string | null,"rate_snapshot"?: number,"status"?: Database["public"]['Enums']["invoice_status"],"void_reason"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "invoices_enrollment_id_fkey"
      columns: ["enrollment_id"]
isOneToOne: false
      referencedRelation: "enrollments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_enrollment_id_fkey"
      columns: ["enrollment_id"]
isOneToOne: false
      referencedRelation: "student_hour_balance"
      referencedColumns: ["enrollment_id"]
    },{
      foreignKeyName: "invoices_paid_by_fkey"
      columns: ["paid_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"lessons": {
                  Row: {
                    "cancel_reason": string | null,"class_id": string,"created_at": string,"end_at": string,"id": string,"start_at": string,"status": Database["public"]['Enums']["lesson_status"],"tutor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cancel_reason"?: string | null,"class_id": string,"created_at"?: string,"end_at": string,"id"?: string,"start_at": string,"status"?: Database["public"]['Enums']["lesson_status"],"tutor_id": string
                  }
                  Update: {
                    "cancel_reason"?: string | null,"class_id"?: string,"created_at"?: string,"end_at"?: string,"id"?: string,"start_at"?: string,"status"?: Database["public"]['Enums']["lesson_status"],"tutor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lessons_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "class_catalogue"
      referencedColumns: ["class_id"]
    },{
      foreignKeyName: "lessons_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "class_financials"
      referencedColumns: ["class_id"]
    },{
      foreignKeyName: "lessons_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lessons_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"logbook_entries": {
                  Row: {
                    "activities": string,"created_at": string,"future_recommendation": string,"id": string,"lesson_id": string,"logbook_id": string,"topic": string,"tutor_observation": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activities": string,"created_at"?: string,"future_recommendation": string,"id"?: string,"lesson_id": string,"logbook_id": string,"topic": string,"tutor_observation": string
                  }
                  Update: {
                    "activities"?: string,"created_at"?: string,"future_recommendation"?: string,"id"?: string,"lesson_id"?: string,"logbook_id"?: string,"topic"?: string,"tutor_observation"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "logbook_entries_lesson_id_fkey"
      columns: ["lesson_id"]
isOneToOne: true
      referencedRelation: "lessons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "logbook_entries_logbook_id_fkey"
      columns: ["logbook_id"]
isOneToOne: false
      referencedRelation: "logbooks"
      referencedColumns: ["id"]
    }
                  ]
                },"logbooks": {
                  Row: {
                    "class_id": string,"created_at": string,"id": string,"month": string,"review_note": string | null,"status": Database["public"]['Enums']["logbook_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "class_id": string,"created_at"?: string,"id"?: string,"month": string,"review_note"?: string | null,"status"?: Database["public"]['Enums']["logbook_status"]
                  }
                  Update: {
                    "class_id"?: string,"created_at"?: string,"id"?: string,"month"?: string,"review_note"?: string | null,"status"?: Database["public"]['Enums']["logbook_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "logbooks_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "class_catalogue"
      referencedColumns: ["class_id"]
    },{
      foreignKeyName: "logbooks_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "class_financials"
      referencedColumns: ["class_id"]
    },{
      foreignKeyName: "logbooks_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"email": string,"full_name": string,"id": string,"role": Database["public"]['Enums']["app_role"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email": string,"full_name": string,"id": string,"role": Database["public"]['Enums']["app_role"]
                  }
                  Update: {
                    "created_at"?: string,"email"?: string,"full_name"?: string,"id"?: string,"role"?: Database["public"]['Enums']["app_role"]
                  }
                  Relationships: [
                    
                  ]
                },"tutor_earnings": {
                  Row: {
                    "amount": number | null,"created_at": string,"hours": number,"id": string,"lesson_id": string,"rate_snapshot": number,"tutor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount"?: never,"created_at"?: string,"hours": number,"id"?: string,"lesson_id": string,"rate_snapshot": number,"tutor_id": string
                  }
                  Update: {
                    "amount"?: never,"created_at"?: string,"hours"?: number,"id"?: string,"lesson_id"?: string,"rate_snapshot"?: number,"tutor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tutor_earnings_lesson_id_fkey"
      columns: ["lesson_id"]
isOneToOne: true
      referencedRelation: "lessons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tutor_earnings_tutor_id_fkey"
      columns: ["tutor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "class_catalogue": {
                  Row: {
                    "capacity": number,"class_id": string,"name": string,"package_hours": number,"package_price": number | null,"seats_left": number | null,"tutor_name": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"class_financials": {
                  Row: {
                    "class_id": string,"margin": number | null,"name": string,"paid_in": number | null,"tutor_earned": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"student_hour_balance": {
                  Row: {
                    "class_id": string,"enrollment_id": string,"hours_bought": number | null,"hours_left": number | null,"hours_used": number | null,"student_id": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "enrollments_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "class_catalogue"
      referencedColumns: ["class_id"]
    },{
      foreignKeyName: "enrollments_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "class_financials"
      referencedColumns: ["class_id"]
    },{
      foreignKeyName: "enrollments_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "enrollments_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "approve_logbook":
{ Args: { "p_logbook_id": string }; Returns: {
              "class_id": string,
"created_at": string,
"id": string,
"month": string,
"review_note": string | null,
"status": Database["public"]['Enums']["logbook_status"]
            }
                          SetofOptions: {
        from: "*"
        to: "logbooks"
        isOneToOne: true
        isSetofReturn: false
      } },
"create_class":
{ Args: { "p_capacity": number,"p_name": string,"p_package_hours": number,"p_student_rate": number,"p_tutor_id": string,"p_tutor_rate": number }; Returns: string
                           },
"create_renewal_invoice":
{ Args: { "p_enrollment_id": string }; Returns: {
              "amount": number | null,
"created_at": string,
"enrollment_id": string,
"hours": number,
"id": string,
"number": number,
"paid_at": string | null,
"paid_by": string | null,
"rate_snapshot": number,
"status": Database["public"]['Enums']["invoice_status"],
"void_reason": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "invoices"
        isOneToOne: true
        isSetofReturn: false
      } },
"enroll_in_class":
{ Args: { "p_class_id": string }; Returns: {
              "amount": number | null,
"created_at": string,
"enrollment_id": string,
"hours": number,
"id": string,
"number": number,
"paid_at": string | null,
"paid_by": string | null,
"rate_snapshot": number,
"status": Database["public"]['Enums']["invoice_status"],
"void_reason": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "invoices"
        isOneToOne: true
        isSetofReturn: false
      } },
"mark_invoice_paid":
{ Args: { "p_invoice_id": string }; Returns: {
              "amount": number | null,
"created_at": string,
"enrollment_id": string,
"hours": number,
"id": string,
"number": number,
"paid_at": string | null,
"paid_by": string | null,
"rate_snapshot": number,
"status": Database["public"]['Enums']["invoice_status"],
"void_reason": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "invoices"
        isOneToOne: true
        isSetofReturn: false
      } },
"request_changes":
{ Args: { "p_logbook_id": string,"p_note": string }; Returns: {
              "class_id": string,
"created_at": string,
"id": string,
"month": string,
"review_note": string | null,
"status": Database["public"]['Enums']["logbook_status"]
            }
                          SetofOptions: {
        from: "*"
        to: "logbooks"
        isOneToOne: true
        isSetofReturn: false
      } },
"submit_logbook":
{ Args: { "p_logbook_id": string }; Returns: {
              "class_id": string,
"created_at": string,
"id": string,
"month": string,
"review_note": string | null,
"status": Database["public"]['Enums']["logbook_status"]
            }
                          SetofOptions: {
        from: "*"
        to: "logbooks"
        isOneToOne: true
        isSetofReturn: false
      } },
"update_class":
{ Args: { "p_capacity"?: number,"p_class_id": string,"p_name"?: string,"p_package_hours"?: number,"p_student_rate"?: number,"p_tutor_id"?: string,"p_tutor_rate"?: number }; Returns: string
                           },
"void_invoice":
{ Args: { "p_invoice_id": string,"p_reason": string }; Returns: {
              "amount": number | null,
"created_at": string,
"enrollment_id": string,
"hours": number,
"id": string,
"number": number,
"paid_at": string | null,
"paid_by": string | null,
"rate_snapshot": number,
"status": Database["public"]['Enums']["invoice_status"],
"void_reason": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "invoices"
        isOneToOne: true
        isSetofReturn: false
      } }
          }
          Enums: {
            "app_role": "admin"|"tutor"|"student","enrollment_status": "pending"|"active"|"cancelled","invoice_status": "unpaid"|"paid"|"void","lesson_status": "scheduled"|"cancelled","logbook_status": "draft"|"submitted"|"changes_requested"|"approved"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "app_role": ["admin", "tutor", "student"],"enrollment_status": ["pending", "active", "cancelled"],"invoice_status": ["unpaid", "paid", "void"],"lesson_status": ["scheduled", "cancelled"],"logbook_status": ["draft", "submitted", "changes_requested", "approved"]
          }
        }
} as const
