export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      academic_sessions: {
        Row: {
          created_at: string
          end_date: string
          id: string
          is_current: boolean
          name: string
          start_date: string
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          is_current?: boolean
          name: string
          start_date: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          is_current?: boolean
          name?: string
          start_date?: string
        }
        Relationships: []
      }
      affective_traits: {
        Row: {
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      announcements: {
        Row: {
          body: string
          class_id: string | null
          created_at: string
          created_by: string
          id: string
          published_at: string | null
          scope: Database["public"]["Enums"]["announcement_scope"]
          title: string
        }
        Insert: {
          body: string
          class_id?: string | null
          created_at?: string
          created_by: string
          id?: string
          published_at?: string | null
          scope: Database["public"]["Enums"]["announcement_scope"]
          title: string
        }
        Update: {
          body?: string
          class_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          published_at?: string | null
          scope?: Database["public"]["Enums"]["announcement_scope"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcements_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_components: {
        Row: {
          id: string
          max_score: number
          name: string
          sort_order: number
          term_id: string
          weight: number
        }
        Insert: {
          id?: string
          max_score?: number
          name: string
          sort_order?: number
          term_id: string
          weight: number
        }
        Update: {
          id?: string
          max_score?: number
          name?: string
          sort_order?: number
          term_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "assessment_components_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "terms"
            referencedColumns: ["id"]
          },
        ]
      }
      assignment_submissions: {
        Row: {
          assignment_id: string
          attachment_path: string | null
          graded_at: string | null
          graded_by: string | null
          id: string
          pupil_id: string
          score: number | null
          status: Database["public"]["Enums"]["submission_status"]
          submitted_at: string | null
          teacher_remark: string | null
        }
        Insert: {
          assignment_id: string
          attachment_path?: string | null
          graded_at?: string | null
          graded_by?: string | null
          id?: string
          pupil_id: string
          score?: number | null
          status?: Database["public"]["Enums"]["submission_status"]
          submitted_at?: string | null
          teacher_remark?: string | null
        }
        Update: {
          assignment_id?: string
          attachment_path?: string | null
          graded_at?: string | null
          graded_by?: string | null
          id?: string
          pupil_id?: string
          score?: number | null
          status?: Database["public"]["Enums"]["submission_status"]
          submitted_at?: string | null
          teacher_remark?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assignment_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_submissions_graded_by_fkey"
            columns: ["graded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_submissions_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: false
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          attachment_path: string | null
          class_subject_id: string
          created_at: string
          created_by: string
          due_date: string
          id: string
          instructions: string | null
          max_score: number | null
          term_id: string
          title: string
          updated_at: string
        }
        Insert: {
          attachment_path?: string | null
          class_subject_id: string
          created_at?: string
          created_by: string
          due_date: string
          id?: string
          instructions?: string | null
          max_score?: number | null
          term_id: string
          title: string
          updated_at?: string
        }
        Update: {
          attachment_path?: string | null
          class_subject_id?: string
          created_at?: string
          created_by?: string
          due_date?: string
          id?: string
          instructions?: string | null
          max_score?: number | null
          term_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_class_subject_id_fkey"
            columns: ["class_subject_id"]
            isOneToOne: false
            referencedRelation: "class_subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "terms"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_records: {
        Row: {
          class_id: string
          created_at: string
          date: string
          id: string
          marked_by: string | null
          pupil_id: string
          status: Database["public"]["Enums"]["attendance_status"]
        }
        Insert: {
          class_id: string
          created_at?: string
          date: string
          id?: string
          marked_by?: string | null
          pupil_id: string
          status: Database["public"]["Enums"]["attendance_status"]
        }
        Update: {
          class_id?: string
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          pupil_id?: string
          status?: Database["public"]["Enums"]["attendance_status"]
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_marked_by_fkey"
            columns: ["marked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: false
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
        ]
      }
      bus_route_stops: {
        Row: {
          id: string
          lat: number
          lng: number
          name: string
          route_id: string
          sequence_order: number
        }
        Insert: {
          id?: string
          lat: number
          lng: number
          name: string
          route_id: string
          sequence_order: number
        }
        Update: {
          id?: string
          lat?: number
          lng?: number
          name?: string
          route_id?: string
          sequence_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "bus_route_stops_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "bus_routes"
            referencedColumns: ["id"]
          },
        ]
      }
      bus_routes: {
        Row: {
          bus_id: string
          created_at: string
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          bus_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          bus_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "bus_routes_bus_id_fkey"
            columns: ["bus_id"]
            isOneToOne: false
            referencedRelation: "buses"
            referencedColumns: ["id"]
          },
        ]
      }
      bus_trips: {
        Row: {
          completed_at: string | null
          created_at: string
          direction: Database["public"]["Enums"]["trip_direction"]
          id: string
          last_lat: number | null
          last_lng: number | null
          last_position_at: string | null
          route_id: string
          started_at: string | null
          status: Database["public"]["Enums"]["trip_status"]
          trip_date: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          direction: Database["public"]["Enums"]["trip_direction"]
          id?: string
          last_lat?: number | null
          last_lng?: number | null
          last_position_at?: string | null
          route_id: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["trip_status"]
          trip_date: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          direction?: Database["public"]["Enums"]["trip_direction"]
          id?: string
          last_lat?: number | null
          last_lng?: number | null
          last_position_at?: string | null
          route_id?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["trip_status"]
          trip_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "bus_trips_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "bus_routes"
            referencedColumns: ["id"]
          },
        ]
      }
      buses: {
        Row: {
          attendant_profile_id: string | null
          created_at: string
          driver_profile_id: string | null
          id: string
          is_active: boolean
          vehicle_identifier: string
        }
        Insert: {
          attendant_profile_id?: string | null
          created_at?: string
          driver_profile_id?: string | null
          id?: string
          is_active?: boolean
          vehicle_identifier: string
        }
        Update: {
          attendant_profile_id?: string | null
          created_at?: string
          driver_profile_id?: string | null
          id?: string
          is_active?: boolean
          vehicle_identifier?: string
        }
        Relationships: [
          {
            foreignKeyName: "buses_attendant_profile_id_fkey"
            columns: ["attendant_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buses_driver_profile_id_fkey"
            columns: ["driver_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          class_id: string | null
          created_at: string
          created_by: string
          description: string | null
          end_at: string | null
          id: string
          reminder_enabled: boolean
          scope: Database["public"]["Enums"]["announcement_scope"]
          start_at: string
          title: string
          updated_at: string
          venue: string | null
        }
        Insert: {
          class_id?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          end_at?: string | null
          id?: string
          reminder_enabled?: boolean
          scope: Database["public"]["Enums"]["announcement_scope"]
          start_at: string
          title: string
          updated_at?: string
          venue?: string | null
        }
        Update: {
          class_id?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          end_at?: string | null
          id?: string
          reminder_enabled?: boolean
          scope?: Database["public"]["Enums"]["announcement_scope"]
          start_at?: string
          title?: string
          updated_at?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      class_subjects: {
        Row: {
          class_id: string
          id: string
          is_active: boolean
          subject_id: string
          subject_teacher_id: string | null
        }
        Insert: {
          class_id: string
          id?: string
          is_active?: boolean
          subject_id: string
          subject_teacher_id?: string | null
        }
        Update: {
          class_id?: string
          id?: string
          is_active?: boolean
          subject_id?: string
          subject_teacher_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "class_subjects_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_subjects_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_subjects_subject_teacher_id_fkey"
            columns: ["subject_teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          arm: string | null
          class_teacher_id: string | null
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          arm?: string | null
          class_teacher_id?: string | null
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          arm?: string | null
          class_teacher_id?: string | null
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "classes_class_teacher_id_fkey"
            columns: ["class_teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          counterpart_profile_id: string
          created_at: string
          guardian_id: string
          id: string
          pupil_id: string | null
        }
        Insert: {
          counterpart_profile_id: string
          created_at?: string
          guardian_id: string
          id?: string
          pupil_id?: string | null
        }
        Update: {
          counterpart_profile_id?: string
          created_at?: string
          guardian_id?: string
          id?: string
          pupil_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_counterpart_profile_id_fkey"
            columns: ["counterpart_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_guardian_id_fkey"
            columns: ["guardian_id"]
            isOneToOne: false
            referencedRelation: "guardians"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: false
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_bill_lines: {
        Row: {
          amount: number
          amount_paid: number
          fee_bill_id: string
          fee_item_id: string
          id: string
          is_opted_in: boolean
          status: Database["public"]["Enums"]["fee_bill_status"]
        }
        Insert: {
          amount: number
          amount_paid?: number
          fee_bill_id: string
          fee_item_id: string
          id?: string
          is_opted_in?: boolean
          status?: Database["public"]["Enums"]["fee_bill_status"]
        }
        Update: {
          amount?: number
          amount_paid?: number
          fee_bill_id?: string
          fee_item_id?: string
          id?: string
          is_opted_in?: boolean
          status?: Database["public"]["Enums"]["fee_bill_status"]
        }
        Relationships: [
          {
            foreignKeyName: "fee_bill_lines_fee_bill_id_fkey"
            columns: ["fee_bill_id"]
            isOneToOne: false
            referencedRelation: "fee_bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_bill_lines_fee_item_id_fkey"
            columns: ["fee_item_id"]
            isOneToOne: false
            referencedRelation: "fee_items"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_bills: {
        Row: {
          amount_paid: number
          balance: number | null
          generated_at: string
          id: string
          pupil_id: string
          status: Database["public"]["Enums"]["fee_bill_status"]
          term_id: string
          total_amount: number
        }
        Insert: {
          amount_paid?: number
          balance?: number | null
          generated_at?: string
          id?: string
          pupil_id: string
          status?: Database["public"]["Enums"]["fee_bill_status"]
          term_id: string
          total_amount?: number
        }
        Update: {
          amount_paid?: number
          balance?: number | null
          generated_at?: string
          id?: string
          pupil_id?: string
          status?: Database["public"]["Enums"]["fee_bill_status"]
          term_id?: string
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "fee_bills_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: false
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_bills_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "terms"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_item_class_rates: {
        Row: {
          amount: number
          class_id: string
          fee_item_id: string
          id: string
          term_id: string
        }
        Insert: {
          amount: number
          class_id: string
          fee_item_id: string
          id?: string
          term_id: string
        }
        Update: {
          amount?: number
          class_id?: string
          fee_item_id?: string
          id?: string
          term_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_item_class_rates_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_item_class_rates_fee_item_id_fkey"
            columns: ["fee_item_id"]
            isOneToOne: false
            referencedRelation: "fee_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_item_class_rates_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "terms"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_items: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_bus_fee_item: boolean
          is_mandatory: boolean
          name: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_bus_fee_item?: boolean
          is_mandatory?: boolean
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_bus_fee_item?: boolean
          is_mandatory?: boolean
          name?: string
        }
        Relationships: []
      }
      grade_scale: {
        Row: {
          grade_letter: string
          id: string
          max_score: number
          min_score: number
          remark: string | null
          session_id: string
        }
        Insert: {
          grade_letter: string
          id?: string
          max_score: number
          min_score: number
          remark?: string | null
          session_id: string
        }
        Update: {
          grade_letter?: string
          id?: string
          max_score?: number
          min_score?: number
          remark?: string | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grade_scale_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "academic_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      guardians: {
        Row: {
          address: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          occupation: string | null
          phone: string | null
          profile_id: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          occupation?: string | null
          phone?: string | null
          profile_id?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          occupation?: string | null
          phone?: string | null
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guardians_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_requests: {
        Row: {
          created_at: string
          end_date: string
          id: string
          leave_type: Database["public"]["Enums"]["leave_type"]
          profile_id: string
          reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          start_date: string
          status: Database["public"]["Enums"]["leave_request_status"]
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          leave_type: Database["public"]["Enums"]["leave_type"]
          profile_id: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          start_date: string
          status?: Database["public"]["Enums"]["leave_request_status"]
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          leave_type?: Database["public"]["Enums"]["leave_type"]
          profile_id?: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          start_date?: string
          status?: Database["public"]["Enums"]["leave_request_status"]
        }
        Relationships: [
          {
            foreignKeyName: "leave_requests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_documents: {
        Row: {
          file_name: string | null
          id: string
          meeting_id: string
          storage_path: string
          uploaded_at: string
          uploaded_by: string
        }
        Insert: {
          file_name?: string | null
          id?: string
          meeting_id: string
          storage_path: string
          uploaded_at?: string
          uploaded_by: string
        }
        Update: {
          file_name?: string | null
          id?: string
          meeting_id?: string
          storage_path?: string
          uploaded_at?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_documents_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_rsvps: {
        Row: {
          id: string
          meeting_id: string
          profile_id: string
          responded_at: string
          response: Database["public"]["Enums"]["rsvp_response"]
        }
        Insert: {
          id?: string
          meeting_id: string
          profile_id: string
          responded_at?: string
          response: Database["public"]["Enums"]["rsvp_response"]
        }
        Update: {
          id?: string
          meeting_id?: string
          profile_id?: string
          responded_at?: string
          response?: Database["public"]["Enums"]["rsvp_response"]
        }
        Relationships: [
          {
            foreignKeyName: "meeting_rsvps_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_rsvps_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      meetings: {
        Row: {
          agenda: string | null
          audience_scope: Database["public"]["Enums"]["meeting_audience_scope"]
          calendar_event_id: string | null
          class_id: string | null
          created_at: string
          created_by: string
          ends_at: string | null
          id: string
          minutes_summary: string | null
          resolutions: string | null
          starts_at: string
          title: string
          updated_at: string
          venue_or_link: string | null
        }
        Insert: {
          agenda?: string | null
          audience_scope: Database["public"]["Enums"]["meeting_audience_scope"]
          calendar_event_id?: string | null
          class_id?: string | null
          created_at?: string
          created_by: string
          ends_at?: string | null
          id?: string
          minutes_summary?: string | null
          resolutions?: string | null
          starts_at: string
          title: string
          updated_at?: string
          venue_or_link?: string | null
        }
        Update: {
          agenda?: string | null
          audience_scope?: Database["public"]["Enums"]["meeting_audience_scope"]
          calendar_event_id?: string | null
          class_id?: string | null
          created_at?: string
          created_by?: string
          ends_at?: string | null
          id?: string
          minutes_summary?: string | null
          resolutions?: string | null
          starts_at?: string
          title?: string
          updated_at?: string
          venue_or_link?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meetings_calendar_event_id_fkey"
            columns: ["calendar_event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meetings_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meetings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          id: string
          read_at: string | null
          sender_profile_id: string
          sent_at: string
        }
        Insert: {
          body: string
          conversation_id: string
          id?: string
          read_at?: string | null
          sender_profile_id: string
          sent_at?: string
        }
        Update: {
          body?: string
          conversation_id?: string
          id?: string
          read_at?: string | null
          sender_profile_id?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_profile_id_fkey"
            columns: ["sender_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications_log: {
        Row: {
          body: string | null
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          id: string
          recipient_profile_id: string | null
          related_entity_id: string | null
          related_entity_type: string | null
          status: string
          title: string
        }
        Insert: {
          body?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          recipient_profile_id?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          status?: string
          title: string
        }
        Update: {
          body?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          recipient_profile_id?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_log_recipient_profile_id_fkey"
            columns: ["recipient_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_allocations: {
        Row: {
          amount_allocated: number
          fee_bill_line_id: string
          id: string
          payment_id: string
        }
        Insert: {
          amount_allocated: number
          fee_bill_line_id: string
          id?: string
          payment_id: string
        }
        Update: {
          amount_allocated?: number
          fee_bill_line_id?: string
          id?: string
          payment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_allocations_fee_bill_line_id_fkey"
            columns: ["fee_bill_line_id"]
            isOneToOne: false
            referencedRelation: "fee_bill_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          family_transaction_id: string
          gateway_provider: string | null
          gateway_raw_response: Json | null
          guardian_id: string
          id: string
          method: Database["public"]["Enums"]["payment_method"]
          paid_at: string
          reference: string
          status: Database["public"]["Enums"]["payment_status"]
        }
        Insert: {
          amount: number
          family_transaction_id?: string
          gateway_provider?: string | null
          gateway_raw_response?: Json | null
          guardian_id: string
          id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          paid_at?: string
          reference: string
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Update: {
          amount?: number
          family_transaction_id?: string
          gateway_provider?: string | null
          gateway_raw_response?: Json | null
          guardian_id?: string
          id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          paid_at?: string
          reference?: string
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "payments_guardian_id_fkey"
            columns: ["guardian_id"]
            isOneToOne: false
            referencedRelation: "guardians"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          date_employed: string | null
          email: string | null
          employment_status: Database["public"]["Enums"]["staff_employment_status"]
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          position: string | null
          role: Database["public"]["Enums"]["user_role"]
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          date_employed?: string | null
          email?: string | null
          employment_status?: Database["public"]["Enums"]["staff_employment_status"]
          full_name: string
          id: string
          is_active?: boolean
          phone?: string | null
          position?: string | null
          role?: Database["public"]["Enums"]["user_role"]
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          date_employed?: string | null
          email?: string | null
          employment_status?: Database["public"]["Enums"]["staff_employment_status"]
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          position?: string | null
          role?: Database["public"]["Enums"]["user_role"]
        }
        Relationships: []
      }
      pupil_affective_ratings: {
        Row: {
          id: string
          pupil_id: string
          rated_by: string | null
          rating: number
          term_id: string
          trait_id: string
        }
        Insert: {
          id?: string
          pupil_id: string
          rated_by?: string | null
          rating: number
          term_id: string
          trait_id: string
        }
        Update: {
          id?: string
          pupil_id?: string
          rated_by?: string | null
          rating?: number
          term_id?: string
          trait_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pupil_affective_ratings_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: false
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pupil_affective_ratings_rated_by_fkey"
            columns: ["rated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pupil_affective_ratings_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pupil_affective_ratings_trait_id_fkey"
            columns: ["trait_id"]
            isOneToOne: false
            referencedRelation: "affective_traits"
            referencedColumns: ["id"]
          },
        ]
      }
      pupil_guardians: {
        Row: {
          guardian_id: string
          id: string
          is_primary_contact: boolean
          pupil_id: string
          relationship: string
        }
        Insert: {
          guardian_id: string
          id?: string
          is_primary_contact?: boolean
          pupil_id: string
          relationship: string
        }
        Update: {
          guardian_id?: string
          id?: string
          is_primary_contact?: boolean
          pupil_id?: string
          relationship?: string
        }
        Relationships: [
          {
            foreignKeyName: "pupil_guardians_guardian_id_fkey"
            columns: ["guardian_id"]
            isOneToOne: false
            referencedRelation: "guardians"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pupil_guardians_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: false
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
        ]
      }
      pupil_route_assignments: {
        Row: {
          created_at: string
          id: string
          pupil_id: string
          route_id: string
          stop_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          pupil_id: string
          route_id: string
          stop_id: string
        }
        Update: {
          created_at?: string
          id?: string
          pupil_id?: string
          route_id?: string
          stop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pupil_route_assignments_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: true
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pupil_route_assignments_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "bus_routes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pupil_route_assignments_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "bus_route_stops"
            referencedColumns: ["id"]
          },
        ]
      }
      pupil_subject_term_results: {
        Row: {
          class_average: number | null
          class_subject_id: string
          computed_at: string
          grade_letter: string | null
          id: string
          position_in_subject: number | null
          pupil_id: string
          subject_teacher_remark: string | null
          term_id: string
          total_score: number | null
        }
        Insert: {
          class_average?: number | null
          class_subject_id: string
          computed_at?: string
          grade_letter?: string | null
          id?: string
          position_in_subject?: number | null
          pupil_id: string
          subject_teacher_remark?: string | null
          term_id: string
          total_score?: number | null
        }
        Update: {
          class_average?: number | null
          class_subject_id?: string
          computed_at?: string
          grade_letter?: string | null
          id?: string
          position_in_subject?: number | null
          pupil_id?: string
          subject_teacher_remark?: string | null
          term_id?: string
          total_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pupil_subject_term_results_class_subject_id_fkey"
            columns: ["class_subject_id"]
            isOneToOne: false
            referencedRelation: "class_subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pupil_subject_term_results_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: false
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pupil_subject_term_results_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "terms"
            referencedColumns: ["id"]
          },
        ]
      }
      pupils: {
        Row: {
          admission_date: string
          admission_number: string
          class_id: string | null
          created_at: string
          date_of_birth: string | null
          first_name: string
          gender: Database["public"]["Enums"]["gender_type"] | null
          home_address: string | null
          id: string
          last_name: string
          middle_name: string | null
          photo_url: string | null
          pupil_id_code: string
          status: Database["public"]["Enums"]["pupil_status"]
          updated_at: string
        }
        Insert: {
          admission_date?: string
          admission_number: string
          class_id?: string | null
          created_at?: string
          date_of_birth?: string | null
          first_name: string
          gender?: Database["public"]["Enums"]["gender_type"] | null
          home_address?: string | null
          id?: string
          last_name: string
          middle_name?: string | null
          photo_url?: string | null
          pupil_id_code: string
          status?: Database["public"]["Enums"]["pupil_status"]
          updated_at?: string
        }
        Update: {
          admission_date?: string
          admission_number?: string
          class_id?: string | null
          created_at?: string
          date_of_birth?: string | null
          first_name?: string
          gender?: Database["public"]["Enums"]["gender_type"] | null
          home_address?: string | null
          id?: string
          last_name?: string
          middle_name?: string | null
          photo_url?: string | null
          pupil_id_code?: string
          status?: Database["public"]["Enums"]["pupil_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pupils_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      report_cards: {
        Row: {
          average_score: number | null
          class_size: number | null
          class_teacher_comment: string | null
          generated_at: string | null
          id: string
          overall_position: number | null
          pdf_storage_path: string | null
          proprietress_comment: string | null
          published_at: string | null
          pupil_id: string
          status: Database["public"]["Enums"]["report_card_status"]
          term_id: string
          times_absent: number | null
          times_present: number | null
          times_school_opened: number | null
        }
        Insert: {
          average_score?: number | null
          class_size?: number | null
          class_teacher_comment?: string | null
          generated_at?: string | null
          id?: string
          overall_position?: number | null
          pdf_storage_path?: string | null
          proprietress_comment?: string | null
          published_at?: string | null
          pupil_id: string
          status?: Database["public"]["Enums"]["report_card_status"]
          term_id: string
          times_absent?: number | null
          times_present?: number | null
          times_school_opened?: number | null
        }
        Update: {
          average_score?: number | null
          class_size?: number | null
          class_teacher_comment?: string | null
          generated_at?: string | null
          id?: string
          overall_position?: number | null
          pdf_storage_path?: string | null
          proprietress_comment?: string | null
          published_at?: string | null
          pupil_id?: string
          status?: Database["public"]["Enums"]["report_card_status"]
          term_id?: string
          times_absent?: number | null
          times_present?: number | null
          times_school_opened?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "report_cards_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: false
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_cards_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "terms"
            referencedColumns: ["id"]
          },
        ]
      }
      scores: {
        Row: {
          assessment_component_id: string
          class_subject_id: string
          entered_at: string
          entered_by: string | null
          id: string
          pupil_id: string
          score: number
          term_id: string
          updated_at: string
        }
        Insert: {
          assessment_component_id: string
          class_subject_id: string
          entered_at?: string
          entered_by?: string | null
          id?: string
          pupil_id: string
          score: number
          term_id: string
          updated_at?: string
        }
        Update: {
          assessment_component_id?: string
          class_subject_id?: string
          entered_at?: string
          entered_by?: string | null
          id?: string
          pupil_id?: string
          score?: number
          term_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scores_assessment_component_id_fkey"
            columns: ["assessment_component_id"]
            isOneToOne: false
            referencedRelation: "assessment_components"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scores_class_subject_id_fkey"
            columns: ["class_subject_id"]
            isOneToOne: false
            referencedRelation: "class_subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scores_entered_by_fkey"
            columns: ["entered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scores_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: false
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scores_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "terms"
            referencedColumns: ["id"]
          },
        ]
      }
      sos_alerts: {
        Row: {
          id: string
          message: string | null
          raised_at: string
          raised_by: string
          resolved: boolean
          resolved_at: string | null
          resolved_by: string | null
          trip_id: string
        }
        Insert: {
          id?: string
          message?: string | null
          raised_at?: string
          raised_by: string
          resolved?: boolean
          resolved_at?: string | null
          resolved_by?: string | null
          trip_id: string
        }
        Update: {
          id?: string
          message?: string | null
          raised_at?: string
          raised_by?: string
          resolved?: boolean
          resolved_at?: string | null
          resolved_by?: string | null
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sos_alerts_raised_by_fkey"
            columns: ["raised_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sos_alerts_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sos_alerts_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "bus_trips"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_attendance: {
        Row: {
          clock_in: string | null
          clock_in_lat: number | null
          clock_in_lng: number | null
          clock_out: string | null
          created_at: string
          date: string
          id: string
          marked_by: string | null
          notes: string | null
          profile_id: string
          status: Database["public"]["Enums"]["attendance_status"]
        }
        Insert: {
          clock_in?: string | null
          clock_in_lat?: number | null
          clock_in_lng?: number | null
          clock_out?: string | null
          created_at?: string
          date: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          profile_id: string
          status?: Database["public"]["Enums"]["attendance_status"]
        }
        Update: {
          clock_in?: string | null
          clock_in_lat?: number | null
          clock_in_lng?: number | null
          clock_out?: string | null
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          profile_id?: string
          status?: Database["public"]["Enums"]["attendance_status"]
        }
        Relationships: [
          {
            foreignKeyName: "staff_attendance_marked_by_fkey"
            columns: ["marked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_attendance_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          code: string | null
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          code?: string | null
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          code?: string | null
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      terms: {
        Row: {
          end_date: string
          id: string
          is_current: boolean
          name: string
          next_term_begins: string | null
          session_id: string
          start_date: string
          term_order: number
        }
        Insert: {
          end_date: string
          id?: string
          is_current?: boolean
          name: string
          next_term_begins?: string | null
          session_id: string
          start_date: string
          term_order: number
        }
        Update: {
          end_date?: string
          id?: string
          is_current?: boolean
          name?: string
          next_term_begins?: string | null
          session_id?: string
          start_date?: string
          term_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "terms_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "academic_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_events: {
        Row: {
          event_type: Database["public"]["Enums"]["trip_event_type"]
          id: string
          lat: number | null
          lng: number | null
          marked_by: string | null
          occurred_at: string
          pupil_id: string
          trip_id: string
        }
        Insert: {
          event_type: Database["public"]["Enums"]["trip_event_type"]
          id?: string
          lat?: number | null
          lng?: number | null
          marked_by?: string | null
          occurred_at?: string
          pupil_id: string
          trip_id: string
        }
        Update: {
          event_type?: Database["public"]["Enums"]["trip_event_type"]
          id?: string
          lat?: number | null
          lng?: number | null
          marked_by?: string | null
          occurred_at?: string
          pupil_id?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_events_marked_by_fkey"
            columns: ["marked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_events_pupil_id_fkey"
            columns: ["pupil_id"]
            isOneToOne: false
            referencedRelation: "pupils"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_events_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "bus_trips"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_staff_attendance_trend: {
        Row: {
          absent_count: number | null
          late_count: number | null
          profile_id: string | null
          total_marked_days: number | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_attendance_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      current_driver_bus_ids: { Args: never; Returns: string[] }
      current_guardian_ids: { Args: never; Returns: string[] }
      current_parent_pupil_ids: { Args: never; Returns: string[] }
      current_subject_teacher_class_subject_ids: {
        Args: never
        Returns: string[]
      }
      current_teacher_class_ids: { Args: never; Returns: string[] }
      current_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      fn_create_pupil_with_guardian: {
        Args: {
          p_admission_number: string
          p_class_id: string
          p_date_of_birth: string | null
          p_first_name: string
          p_gender: Database["public"]["Enums"]["gender_type"] | null
          p_guardian_id: string
          p_home_address: string | null
          p_is_primary_contact: boolean
          p_last_name: string
          p_middle_name: string | null
          p_relationship: string
        }
        Returns: string
      }
      fn_generate_fee_bill: {
        Args: { p_pupil_id: string; p_term_id: string }
        Returns: string
      }
      fn_get_route_manifest: {
        Args: { p_route_id: string }
        Returns: {
          pupil_id: string
          pupil_name: string
          stop_id: string
          stop_name: string
          stop_sequence: number
        }[]
      }
      fn_grade_assignment_submission: {
        Args: {
          p_assignment_id: string
          p_pupil_id: string
          p_score: number
          p_teacher_remark: string | null
        }
        Returns: undefined
      }
      fn_promote_pupils: {
        Args: {
          p_from_class_id: string
          p_pupil_ids: string[]
          p_to_class_id: string
        }
        Returns: undefined
      }
      fn_publish_report_cards: {
        Args: { p_class_id: string; p_term_id: string }
        Returns: undefined
      }
      fn_recompute_subject_results: {
        Args: { p_class_subject_id: string; p_term_id: string }
        Returns: undefined
      }
      fn_set_fee_line_optin: {
        Args: { p_fee_bill_line_id: string; p_opted_in: boolean }
        Returns: undefined
      }
      fn_set_report_card_comments: {
        Args: {
          p_class_teacher_comment: string | null
          p_proprietress_comment: string | null
          p_report_card_id: string
        }
        Returns: undefined
      }
      fn_submit_assignment: {
        Args: {
          p_assignment_id: string
          p_attachment_path: string
          p_pupil_id: string
        }
        Returns: string
      }
      is_staff_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      announcement_scope: "school_wide" | "class"
      attendance_status: "present" | "absent" | "late" | "excused"
      fee_bill_status: "unpaid" | "partial" | "paid"
      gender_type: "male" | "female"
      leave_request_status: "pending" | "approved" | "declined"
      leave_type: "sick" | "casual" | "annual" | "other"
      meeting_audience_scope: "all_parents" | "class_parents" | "all_staff"
      notification_channel: "push" | "sms" | "email" | "in_app"
      payment_method:
        | "stub"
        | "card"
        | "bank_transfer"
        | "mobile_money"
        | "cash"
      payment_status: "pending" | "success" | "failed"
      pupil_status: "active" | "graduated" | "withdrawn" | "transferred"
      report_card_status: "draft" | "published"
      rsvp_response: "attending" | "not_attending" | "maybe"
      staff_employment_status: "active" | "on_leave" | "resigned"
      submission_status: "pending" | "submitted" | "late" | "graded"
      trip_direction: "morning" | "afternoon"
      trip_event_type: "boarded" | "alighted"
      trip_status: "scheduled" | "in_progress" | "completed" | "cancelled"
      user_role:
        | "proprietress"
        | "class_teacher"
        | "subject_teacher"
        | "parent"
        | "admin"
        | "bus_driver_attendant"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      announcement_scope: ["school_wide", "class"],
      attendance_status: ["present", "absent", "late", "excused"],
      fee_bill_status: ["unpaid", "partial", "paid"],
      gender_type: ["male", "female"],
      leave_request_status: ["pending", "approved", "declined"],
      leave_type: ["sick", "casual", "annual", "other"],
      meeting_audience_scope: ["all_parents", "class_parents", "all_staff"],
      notification_channel: ["push", "sms", "email", "in_app"],
      payment_method: ["stub", "card", "bank_transfer", "mobile_money", "cash"],
      payment_status: ["pending", "success", "failed"],
      pupil_status: ["active", "graduated", "withdrawn", "transferred"],
      report_card_status: ["draft", "published"],
      rsvp_response: ["attending", "not_attending", "maybe"],
      staff_employment_status: ["active", "on_leave", "resigned"],
      submission_status: ["pending", "submitted", "late", "graded"],
      trip_direction: ["morning", "afternoon"],
      trip_event_type: ["boarded", "alighted"],
      trip_status: ["scheduled", "in_progress", "completed", "cancelled"],
      user_role: [
        "proprietress",
        "class_teacher",
        "subject_teacher",
        "parent",
        "admin",
        "bus_driver_attendant",
      ],
    },
  },
} as const
