export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'free' | 'premium' | 'admin'
          is_leader: boolean
          leader_since: string | null
          formacao_concluida: boolean
          formacao_concluida_at: string | null
          is_mestre: boolean
          is_shop_owner: boolean
          beit_midrash_seat: 'none' | 'talmid' | 'moreh'
          whatsapp: string | null
          whatsapp_notify: boolean
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          mp_subscription_id: string | null
          asaas_customer_id: string | null
          asaas_pix_authorization_id: string | null
          asaas_subscription_id: string | null
          cpf_cnpj: string | null
          subscription_status: 'active' | 'canceled' | 'past_due' | null
          subscription_current_period_end: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'free' | 'premium' | 'admin'
          is_leader?: boolean
          leader_since?: string | null
          formacao_concluida?: boolean
          formacao_concluida_at?: string | null
          is_mestre?: boolean
          is_shop_owner?: boolean
          beit_midrash_seat?: 'none' | 'talmid' | 'moreh'
          whatsapp?: string | null
          whatsapp_notify?: boolean
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          mp_subscription_id?: string | null
          asaas_customer_id?: string | null
          asaas_pix_authorization_id?: string | null
          asaas_subscription_id?: string | null
          cpf_cnpj?: string | null
          subscription_status?: 'active' | 'canceled' | 'past_due' | null
          subscription_current_period_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'free' | 'premium' | 'admin'
          is_leader?: boolean
          leader_since?: string | null
          formacao_concluida?: boolean
          formacao_concluida_at?: string | null
          is_mestre?: boolean
          is_shop_owner?: boolean
          beit_midrash_seat?: 'none' | 'talmid' | 'moreh'
          whatsapp?: string | null
          whatsapp_notify?: boolean
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          mp_subscription_id?: string | null
          asaas_customer_id?: string | null
          asaas_pix_authorization_id?: string | null
          asaas_subscription_id?: string | null
          cpf_cnpj?: string | null
          subscription_status?: 'active' | 'canceled' | 'past_due' | null
          subscription_current_period_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      beit_midrash_state: {
        Row: {
          id: number
          title: string
          youtube_watch_url: string | null
          egress_id: string | null
          is_live: boolean
          updated_at: string
        }
        Insert: {
          id?: number
          title?: string
          youtube_watch_url?: string | null
          egress_id?: string | null
          is_live?: boolean
          updated_at?: string
        }
        Update: {
          id?: number
          title?: string
          youtube_watch_url?: string | null
          egress_id?: string | null
          is_live?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      shop_products: {
        Row: {
          id: string
          slug: string
          name: string
          description: string
          price_cents: number
          category: string
          category_id: string | null
          image_url: string | null
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          description?: string
          price_cents: number
          category?: string
          category_id?: string | null
          image_url?: string | null
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          description?: string
          price_cents?: number
          category?: string
          category_id?: string | null
          image_url?: string | null
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      shop_categories: {
        Row: {
          id: string
          name: string
          parent_id: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          parent_id?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          parent_id?: string | null
          sort_order?: number
          created_at?: string
        }
        Relationships: []
      }
      shop_promotions: {
        Row: {
          id: string
          title: string
          body: string
          product_id: string | null
          product_name: string | null
          product_slug: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          body: string
          product_id?: string | null
          product_name?: string | null
          product_slug?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          body?: string
          product_id?: string | null
          product_name?: string | null
          product_slug?: string | null
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      leader_modules: {
        Row: {
          id: string
          slug: string
          month_num: number
          stage: number
          stage_label: string
          title: string
          subtitle: string | null
          excerpt: string
          content: string
          is_published: boolean
          reading_time_minutes: number
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          month_num: number
          stage: number
          stage_label: string
          title: string
          subtitle?: string | null
          excerpt?: string
          content?: string
          is_published?: boolean
          reading_time_minutes?: number
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          month_num?: number
          stage?: number
          stage_label?: string
          title?: string
          subtitle?: string | null
          excerpt?: string
          content?: string
          is_published?: boolean
          reading_time_minutes?: number
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      studies: {
        Row: {
          id: string
          slug: string
          title: string
          title_hebrew: string | null
          category: string
          content: string
          excerpt: string
          is_premium: boolean
          author: string
          reading_time_minutes: number
          tags: string[]
          published_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          title_hebrew?: string | null
          category: string
          content: string
          excerpt: string
          is_premium?: boolean
          author: string
          reading_time_minutes?: number
          tags?: string[]
          published_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          title_hebrew?: string | null
          category?: string
          content?: string
          excerpt?: string
          is_premium?: boolean
          author?: string
          reading_time_minutes?: number
          tags?: string[]
          published_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      parashot: {
        Row: {
          id: string
          slug: string
          name: string
          name_hebrew: string
          book: string
          week_number: number
          haftarah: string
          haftarah_hebrew: string
          summary: string
          peshat: string
          remez: string
          drash: string
          sod: string
          is_premium: boolean
          pdf_url: string | null
          pdf_premium_url: string | null
          pdf_kabbalah_url: string | null
          published_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          name_hebrew: string
          book: string
          week_number: number
          haftarah: string
          haftarah_hebrew: string
          summary: string
          peshat: string
          remez: string
          drash: string
          sod: string
          is_premium?: boolean
          pdf_url?: string | null
          pdf_premium_url?: string | null
          pdf_kabbalah_url?: string | null
          published_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          name_hebrew?: string
          book?: string
          week_number?: number
          haftarah?: string
          haftarah_hebrew?: string
          summary?: string
          peshat?: string
          remez?: string
          drash?: string
          sod?: string
          is_premium?: boolean
          pdf_url?: string | null
          pdf_premium_url?: string | null
          pdf_kabbalah_url?: string | null
          published_at?: string
        }
        Relationships: []
      }
      aliyot: {
        Row: {
          id: string
          parasha_id: string
          aliyah_number: number
          day_of_week: number
          title: string
          content: string
          level_pardes: string[] | null
          pdf_url: string | null
          pdf_premium_url: string | null
          pdf_kabbalah_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          parasha_id: string
          aliyah_number: number
          day_of_week: number
          title: string
          content: string
          level_pardes?: string[] | null
          pdf_url?: string | null
          pdf_premium_url?: string | null
          pdf_kabbalah_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          parasha_id?: string
          aliyah_number?: number
          day_of_week?: number
          title?: string
          content?: string
          level_pardes?: string[] | null
          pdf_url?: string | null
          pdf_premium_url?: string | null
          pdf_kabbalah_url?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'aliyot_parasha_id_fkey'
            columns: ['parasha_id']
            referencedRelation: 'parashot'
            referencedColumns: ['id']
          }
        ]
      }
      chagim: {
        Row: {
          id: string
          slug: string
          name: string
          name_hebrew: string
          category: string
          month_hebrew: string | null
          day_start: number | null
          duration_days: number
          summary: string
          content: string
          peshat: string
          remez: string
          drash: string
          sod: string
          level_pardes: string[] | null
          is_premium: boolean
          pdf_url: string | null
          pdf_premium_url: string | null
          pdf_kabbalah_url: string | null
          published_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          name_hebrew: string
          category: string
          month_hebrew?: string | null
          day_start?: number | null
          duration_days?: number
          summary: string
          content?: string
          peshat?: string
          remez?: string
          drash?: string
          sod?: string
          level_pardes?: string[] | null
          is_premium?: boolean
          pdf_url?: string | null
          pdf_premium_url?: string | null
          pdf_kabbalah_url?: string | null
          published_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          name_hebrew?: string
          category?: string
          month_hebrew?: string | null
          day_start?: number | null
          duration_days?: number
          summary?: string
          content?: string
          peshat?: string
          remez?: string
          drash?: string
          sod?: string
          level_pardes?: string[] | null
          is_premium?: boolean
          pdf_url?: string | null
          pdf_premium_url?: string | null
          pdf_kabbalah_url?: string | null
          published_at?: string
        }
        Relationships: []
      }
      chag_sections: {
        Row: {
          id: string
          chag_id: string
          order_num: number
          title: string
          content: string
          level_pardes: string[] | null
          is_premium: boolean
          pdf_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          chag_id: string
          order_num: number
          title: string
          content: string
          level_pardes?: string[] | null
          is_premium?: boolean
          pdf_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          chag_id?: string
          order_num?: number
          title?: string
          content?: string
          level_pardes?: string[] | null
          is_premium?: boolean
          pdf_url?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'chag_sections_chag_id_fkey'
            columns: ['chag_id']
            referencedRelation: 'chagim'
            referencedColumns: ['id']
          }
        ]
      }
      kehilah_events: {
        Row: {
          id: string
          title: string
          description: string
          event_type: string
          starts_at: string
          ends_at: string | null
          location: string
          live_url: string | null
          is_public: boolean
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string
          event_type?: string
          starts_at: string
          ends_at?: string | null
          location?: string
          live_url?: string | null
          is_public?: boolean
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          event_type?: string
          starts_at?: string
          ends_at?: string | null
          location?: string
          live_url?: string | null
          is_public?: boolean
          sort_order?: number
          created_at?: string
        }
        Relationships: []
      }
      prayer_requests: {
        Row: {
          id: string
          user_id: string | null
          contact_name: string | null
          contact_email: string | null
          message: string
          is_anonymous: boolean
          status: string
          response_text: string | null
          responded_by: string | null
          responded_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          contact_name?: string | null
          contact_email?: string | null
          message: string
          is_anonymous?: boolean
          status?: string
          response_text?: string | null
          responded_by?: string | null
          responded_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          contact_name?: string | null
          contact_email?: string | null
          message?: string
          is_anonymous?: boolean
          status?: string
          response_text?: string | null
          responded_by?: string | null
          responded_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          body: string
          link: string | null
          metadata: Json
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          body?: string
          link?: string | null
          metadata?: Json
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          body?: string
          link?: string | null
          metadata?: Json
          read_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      kehilah_testimonials: {
        Row: {
          id: string
          author_display_name: string
          body: string
          city: string | null
          is_approved: boolean
          is_featured: boolean
          sort_order: number
          user_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          author_display_name: string
          body: string
          city?: string | null
          is_approved?: boolean
          is_featured?: boolean
          sort_order?: number
          user_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          author_display_name?: string
          body?: string
          city?: string | null
          is_approved?: boolean
          is_featured?: boolean
          sort_order?: number
          user_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      site_feedback: {
        Row: {
          id: string
          user_id: string | null
          category: string
          subject: string
          message: string
          contact_name: string | null
          contact_email: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          category: string
          subject?: string
          message: string
          contact_name?: string | null
          contact_email?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          category?: string
          subject?: string
          message?: string
          contact_name?: string | null
          contact_email?: string | null
          status?: string
          created_at?: string
        }
        Relationships: []
      }
      library_books: {
        Row: {
          id: string
          slug: string | null
          title: string
          title_hebrew: string | null
          author: string
          description: string
          category: string
          is_premium: boolean
          file_url: string | null
          cover_url: string | null
          published_year: number | null
          created_at: string
        }
        Insert: {
          id?: string
          slug?: string | null
          title: string
          title_hebrew?: string | null
          author: string
          description: string
          category: string
          is_premium?: boolean
          file_url?: string | null
          cover_url?: string | null
          published_year?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          slug?: string | null
          title?: string
          title_hebrew?: string | null
          author?: string
          description?: string
          category?: string
          is_premium?: boolean
          file_url?: string | null
          cover_url?: string | null
          published_year?: number | null
          created_at?: string
        }
        Relationships: []
      }
      leader_announcements: {
        Row: {
          id: string
          title: string
          body: string
          pinned: boolean
          is_published: boolean
          show_on_home: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          body?: string
          pinned?: boolean
          is_published?: boolean
          show_on_home?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          body?: string
          pinned?: boolean
          is_published?: boolean
          show_on_home?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      leader_resources: {
        Row: {
          id: string
          title: string
          description: string
          category: string
          file_url: string
          is_published: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string
          category?: string
          file_url: string
          is_published?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          category?: string
          file_url?: string
          is_published?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_public_stats: {
        Row: {
          id: number
          members_count: number
          visitors_count: number
          leaders_count: number
          mestres_count: number
          updated_at: string
        }
        Insert: {
          id?: number
          members_count?: number
          visitors_count?: number
          leaders_count?: number
          mestres_count?: number
          updated_at?: string
        }
        Update: {
          id?: number
          members_count?: number
          visitors_count?: number
          leaders_count?: number
          mestres_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      escola_courses: {
        Row: {
          id: string
          slug: string
          title: string
          certification_title: string
          subtitle: string
          audience: string
          prerequisite_course_id: string | null
          sort_order: number
          requires_leader: boolean
          profile_flag_on_complete: string | null
          is_published: boolean
          created_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          certification_title: string
          subtitle?: string
          audience?: string
          prerequisite_course_id?: string | null
          sort_order?: number
          requires_leader?: boolean
          profile_flag_on_complete?: string | null
          is_published?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          certification_title?: string
          subtitle?: string
          audience?: string
          prerequisite_course_id?: string | null
          sort_order?: number
          requires_leader?: boolean
          profile_flag_on_complete?: string | null
          is_published?: boolean
          created_at?: string
        }
        Relationships: []
      }
      escola_course_stages: {
        Row: {
          id: string
          course_id: string
          stage_number: number
          slug: string
          title: string
          subtitle: string
          passing_score_pct: number
          questionnaire: Json
        }
        Insert: {
          id?: string
          course_id: string
          stage_number: number
          slug: string
          title: string
          subtitle?: string
          passing_score_pct?: number
          questionnaire?: Json
        }
        Update: {
          id?: string
          course_id?: string
          stage_number?: number
          slug?: string
          title?: string
          subtitle?: string
          passing_score_pct?: number
          questionnaire?: Json
        }
        Relationships: []
      }
      escola_enrollments: {
        Row: {
          id: string
          user_id: string
          course_id: string
          highest_unlocked_stage: number
          status: 'active' | 'completed'
          started_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          course_id: string
          highest_unlocked_stage?: number
          status?: 'active' | 'completed'
          started_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          course_id?: string
          highest_unlocked_stage?: number
          status?: 'active' | 'completed'
          started_at?: string
          completed_at?: string | null
        }
        Relationships: []
      }
      escola_stage_attempts: {
        Row: {
          id: string
          user_id: string
          stage_id: string
          answers: Json
          score_pct: number
          is_apt: boolean
          status: 'submitted' | 'awaiting_colacao' | 'approved' | 'rejected'
          submitted_at: string
          reviewed_at: string | null
          reviewed_by: string | null
        }
        Insert: {
          id?: string
          user_id: string
          stage_id: string
          answers?: Record<string, string>
          score_pct?: number
          is_apt?: boolean
          status?: 'submitted' | 'awaiting_colacao' | 'approved' | 'rejected'
          submitted_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          stage_id?: string
          answers?: Record<string, string>
          score_pct?: number
          is_apt?: boolean
          status?: 'submitted' | 'awaiting_colacao' | 'approved' | 'rejected'
          submitted_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Relationships: []
      }
      escola_colacao_queue: {
        Row: {
          id: string
          user_id: string
          course_id: string
          stage_id: string
          attempt_id: string
          kind: 'stage' | 'course_diploma'
          status: 'pending' | 'approved' | 'rejected'
          created_at: string
          resolved_at: string | null
          resolved_by: string | null
          admin_note: string | null
        }
        Insert: {
          id?: string
          user_id: string
          course_id: string
          stage_id: string
          attempt_id: string
          kind?: 'stage' | 'course_diploma'
          status?: 'pending' | 'approved' | 'rejected'
          created_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
          admin_note?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          course_id?: string
          stage_id?: string
          attempt_id?: string
          kind?: 'stage' | 'course_diploma'
          status?: 'pending' | 'approved' | 'rejected'
          created_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
          admin_note?: string | null
        }
        Relationships: []
      }
      escola_diplomas: {
        Row: {
          id: string
          user_id: string
          course_id: string
          colacao_id: string | null
          certificate_code: string
          course_title: string
          certification_title: string
          issued_at: string
          issued_by: string | null
        }
        Insert: {
          id?: string
          user_id: string
          course_id: string
          colacao_id?: string | null
          certificate_code: string
          course_title: string
          certification_title: string
          issued_at?: string
          issued_by?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          course_id?: string
          colacao_id?: string | null
          certificate_code?: string
          course_title?: string
          certification_title?: string
          issued_at?: string
          issued_by?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
