export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      companies: {
        Row: {
          address: string | null
          banner_url: string | null
          business_type: string | null
          created_at: string
          id: string
          logo_url: string | null
          name: string
          primary_color: string
          secondary_color: string
          slug: string
          timezone: string
          whatsapp: string | null
          working_hours: Json
        }
        Insert: {
          address?: string | null
          banner_url?: string | null
          business_type?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          name: string
          primary_color?: string
          secondary_color?: string
          slug: string
          timezone?: string
          whatsapp?: string | null
          working_hours?: Json
        }
        Update: {
          address?: string | null
          banner_url?: string | null
          business_type?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          name?: string
          primary_color?: string
          secondary_color?: string
          slug?: string
          timezone?: string
          whatsapp?: string | null
          working_hours?: Json
        }
        Relationships: []
      }
      users: {
        Row: {
          company_id: string
          created_at: string
          email: string
          id: string
          name: string
          role: string
        }
        Insert: {
          company_id: string
          created_at?: string
          email: string
          id: string
          name: string
          role?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          }
        ]
      }
      services: {
        Row: {
          company_id: string
          color: string | null
          created_at: string
          duration: number
          id: string
          image_url: string | null
          name: string
          price: number
          resource_type: string | null
          capacity: number | null
        }
        Insert: {
          company_id: string
          color?: string | null
          created_at?: string
          duration: number
          id?: string
          image_url?: string | null
          name: string
          price: number
          resource_type?: string | null
          capacity?: number | null
        }
        Update: {
          company_id?: string
          color?: string | null
          created_at?: string
          duration?: number
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          resource_type?: string | null
          capacity?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "services_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          }
        ]
      }
      bookings: {
        Row: {
          booking_date: string
          booking_time: string
          company_id: string
          created_at: string
          customer_name: string
          customer_phone: string
          id: string
          service_id: string
          staff_id: string | null
          status: string
        }
        Insert: {
          booking_date: string
          booking_time: string
          company_id: string
          created_at?: string
          customer_name: string
          customer_phone: string
          id?: string
          service_id: string
          staff_id?: string | null
          status?: string
        }
        Update: {
          booking_date?: string
          booking_time?: string
          company_id?: string
          created_at?: string
          customer_name?: string
          customer_phone?: string
          id?: string
          service_id?: string
          staff_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          }
        ]
      }
      customers: {
        Row: {
          company_id: string
          created_at: string
          email: string | null
          id: string
          name: string
          phone: string
        }
        Insert: {
          company_id: string
          created_at?: string
          email?: string | null
          id?: string
          name: string
          phone: string
        }
        Update: {
          company_id?: string
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          }
        ]
      }
      staff: {
        Row: {
          avatar_url: string | null
          bio: string | null
          company_id: string
          created_at: string
          id: string
          name: string
          rating: number
          role: string
          specialty: string | null
          work_end: string
          work_start: string
          availability: Json
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          company_id: string
          created_at?: string
          id?: string
          name: string
          rating?: number
          role: string
          specialty?: string | null
          work_end?: string
          work_start?: string
          availability?: Json
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          company_id?: string
          created_at?: string
          id?: string
          name?: string
          rating?: number
          role?: string
          specialty?: string | null
          work_end?: string
          work_start?: string
          availability?: Json
        }
        Relationships: [
          {
            foreignKeyName: "staff_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          }
        ]
      }
      company_settings: {
        Row: {
          booking_confirmation_mode: string
          bookings_paused: boolean
          company_id: string
          created_at: string
          daily_booking_limit: number | null
          pause_reason: string | null
          slot_interval: number
          updated_at: string
        }
        Insert: {
          booking_confirmation_mode?: string
          bookings_paused?: boolean
          company_id: string
          created_at?: string
          daily_booking_limit?: number | null
          pause_reason?: string | null
          slot_interval?: number
          updated_at?: string
        }
        Update: {
          booking_confirmation_mode?: string
          bookings_paused?: boolean
          company_id?: string
          created_at?: string
          daily_booking_limit?: number | null
          pause_reason?: string | null
          slot_interval?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          }
        ]
      }
      schedule_blocks: {
        Row: {
          all_day: boolean
          block_type: string
          company_id: string
          created_at: string
          ends_at: string
          id: string
          reason: string
          staff_id: string | null
          starts_at: string
        }
        Insert: {
          all_day?: boolean
          block_type?: string
          company_id: string
          created_at?: string
          ends_at: string
          id?: string
          reason: string
          staff_id?: string | null
          starts_at: string
        }
        Update: {
          all_day?: boolean
          block_type?: string
          company_id?: string
          created_at?: string
          ends_at?: string
          id?: string
          reason?: string
          staff_id?: string | null
          starts_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      get_public_booking_page: {
        Args: {
          company_slug: string
          selected_date: string
        }
        Returns: Json
      }
      create_public_booking: {
        Args: {
          company_slug: string
          selected_service_id: string
          selected_staff_id: string | null
          customer_name: string
          customer_phone: string
          customer_email: string
          selected_date: string
          selected_time: string
        }
        Returns: Json
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
