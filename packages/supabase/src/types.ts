export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole =
  | "student"
  | "teacher"
  | "client"
  | "customer"
  | "employee_hr_finance"
  | "employee_marketing"
  | "admin";

export type StudentStatus =
  | "pending"
  | "active"
  | "rejected"
  | "suspended"
  | "graduated";

export type CourseCategory =
  | "online"
  | "20-day"
  | "full-time"
  | "weekend"
  | "residential"
  | "vip-1-on-1";

export type LibraryItemType = "article" | "video" | "guide" | "research";

export type FeedbackPostType =
  | "feedback"
  | "announcement"
  | "testimonial"
  | "market_update";

export type PlatformOrigin =
  | "academy"
  | "service-hub"
  | "shop"
  | "master-os";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: UserRole;
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          role?: UserRole;
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          role?: UserRole;
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      students: {
        Row: {
          id: string;
          profile_id: string;
          student_id_number: string;
          qr_code: string | null;
          qr_image_url: string | null;
          status: StudentStatus;
          enrolled_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          student_id_number?: string;
          qr_code?: string | null;
          qr_image_url?: string | null;
          status?: StudentStatus;
          enrolled_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          student_id_number?: string;
          qr_code?: string | null;
          qr_image_url?: string | null;
          status?: StudentStatus;
          enrolled_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "students_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      courses: {
        Row: {
          id: string;
          title: string;
          slug: string | null;
          category: CourseCategory;
          format: string;
          duration: string | null;
          nvq_level: string | null;
          description: string | null;
          price: number;
          currency: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug?: string | null;
          category: CourseCategory;
          format: string;
          duration?: string | null;
          nvq_level?: string | null;
          description?: string | null;
          price?: number;
          currency?: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string | null;
          category?: CourseCategory;
          format?: string;
          duration?: string | null;
          nvq_level?: string | null;
          description?: string | null;
          price?: number;
          currency?: string;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      enrollments: {
        Row: {
          id: string;
          student_id: string;
          course_id: string;
          enrolled_at: string;
          status: "pending" | "active" | "completed" | "cancelled";
        };
        Insert: {
          id?: string;
          student_id: string;
          course_id: string;
          enrolled_at?: string;
          status?: "pending" | "active" | "completed" | "cancelled";
        };
        Update: {
          id?: string;
          student_id?: string;
          course_id?: string;
          enrolled_at?: string;
          status?: "pending" | "active" | "completed" | "cancelled";
        };
        Relationships: [
          {
            foreignKeyName: "enrollments_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      attendance: {
        Row: {
          id: string;
          student_id: string;
          course_id: string | null;
          date: string;
          scanned_by_teacher_id: string | null;
          method: "qr" | "manual" | "online";
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          course_id?: string | null;
          date?: string;
          scanned_by_teacher_id?: string | null;
          method?: "qr" | "manual" | "online";
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          course_id?: string | null;
          date?: string;
          scanned_by_teacher_id?: string | null;
          method?: "qr" | "manual" | "online";
          created_at?: string;
        };
        Relationships: [];
      };
      vouchers: {
        Row: {
          id: string;
          student_id: string;
          code: string;
          value: number;
          is_used: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          code: string;
          value?: number;
          is_used?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          code?: string;
          value?: number;
          is_used?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      library_items: {
        Row: {
          id: string;
          title: string;
          type: LibraryItemType;
          summary: string | null;
          body: string | null;
          content_url: string | null;
          file_url: string | null;
          video_url: string | null;
          course_id: string | null;
          is_free: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          type: LibraryItemType;
          summary?: string | null;
          body?: string | null;
          content_url?: string | null;
          file_url?: string | null;
          video_url?: string | null;
          course_id?: string | null;
          is_free?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          type?: LibraryItemType;
          summary?: string | null;
          body?: string | null;
          content_url?: string | null;
          file_url?: string | null;
          video_url?: string | null;
          course_id?: string | null;
          is_free?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      jobs: {
        Row: {
          id: string;
          title: string;
          company: string;
          country: string;
          city: string | null;
          salary_range: string;
          employment_type: string;
          description: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          company: string;
          country: string;
          city?: string | null;
          salary_range: string;
          employment_type?: string;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          company?: string;
          country?: string;
          city?: string | null;
          salary_range?: string;
          employment_type?: string;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      service_requests: {
        Row: {
          id: string;
          client_id: string;
          service_type: string;
          notes: string | null;
          status: "pending" | "approved" | "in_progress" | "completed" | "rejected";
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          service_type: string;
          notes?: string | null;
          status?: "pending" | "approved" | "in_progress" | "completed" | "rejected";
          created_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          service_type?: string;
          notes?: string | null;
          status?: "pending" | "approved" | "in_progress" | "completed" | "rejected";
          created_at?: string;
        };
        Relationships: [];
      };
      events: {
        Row: {
          id: string;
          title: string;
          location: string;
          date: string;
          capacity: number | null;
          price: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          location: string;
          date: string;
          capacity?: number | null;
          price?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          location?: string;
          date?: string;
          capacity?: number | null;
          price?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      event_bookings: {
        Row: {
          id: string;
          client_id: string;
          event_id: string;
          status: "pending" | "confirmed" | "cancelled";
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          event_id: string;
          status?: "pending" | "confirmed" | "cancelled";
          created_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          event_id?: string;
          status?: "pending" | "confirmed" | "cancelled";
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          price: number;
          currency: string;
          media_urls: string[];
          vr_asset_url: string | null;
          stock: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          price?: number;
          currency?: string;
          media_urls?: string[];
          vr_asset_url?: string | null;
          stock?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          price?: number;
          currency?: string;
          media_urls?: string[];
          vr_asset_url?: string | null;
          stock?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          customer_id: string | null;
          total: number;
          status: "pending" | "paid" | "shipped" | "completed" | "cancelled";
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_id?: string | null;
          total?: number;
          status?: "pending" | "paid" | "shipped" | "completed" | "cancelled";
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string | null;
          total?: number;
          status?: "pending" | "paid" | "shipped" | "completed" | "cancelled";
          created_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          qty: number;
          price: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          qty: number;
          price: number;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          qty?: number;
          price?: number;
        };
        Relationships: [];
      };
      employees: {
        Row: {
          id: string;
          profile_id: string;
          department: "hr_finance" | "marketing_sales" | "teachers" | "admin";
          position: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          department: "hr_finance" | "marketing_sales" | "teachers" | "admin";
          position: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          department?: "hr_finance" | "marketing_sales" | "teachers" | "admin";
          position?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      feedback_posts: {
        Row: {
          id: string;
          author_name: string;
          platform_origin: PlatformOrigin;
          content: string;
          type: FeedbackPostType;
          created_by: string | null;
          created_at: string;
          is_live: boolean;
        };
        Insert: {
          id?: string;
          author_name?: string;
          platform_origin?: PlatformOrigin;
          content: string;
          type?: FeedbackPostType;
          created_by?: string | null;
          created_at?: string;
          is_live?: boolean;
        };
        Update: {
          id?: string;
          author_name?: string;
          platform_origin?: PlatformOrigin;
          content?: string;
          type?: FeedbackPostType;
          created_by?: string | null;
          created_at?: string;
          is_live?: boolean;
        };
        Relationships: [];
      };
      online_classes: {
        Row: {
          id: string;
          course_id: string;
          title: string | null;
          zoom_link: string | null;
          whatsapp_group: string | null;
          scheduled_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title?: string | null;
          zoom_link?: string | null;
          whatsapp_group?: string | null;
          scheduled_at: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          title?: string | null;
          zoom_link?: string | null;
          whatsapp_group?: string | null;
          scheduled_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      // Review-only premium candidate; not deployed by this type declaration.
      gdi_has_premium_access: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      current_user_role: {
        Args: Record<PropertyKey, never>;
        Returns: UserRole;
      };
      consume_registration_email_rate_limit: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      consume_attendance_scan_rate_limit: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      record_attendance_once: {
        Args: { p_qr_token: string; p_course_id?: string | null };
        Returns: { attendance_id: string; student_id: string; duplicate: boolean }[];
      };
      admin_set_profile_role: {
        Args: { p_profile_id: string; p_new_role: UserRole };
        Returns: undefined;
      };
      enroll_current_student: {
        Args: { p_course_id: string };
        Returns: string;
      };
    };
    Enums: {
      user_role: UserRole;
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Student = Database["public"]["Tables"]["students"]["Row"];
export type Course = Database["public"]["Tables"]["courses"]["Row"];
export type Enrollment = Database["public"]["Tables"]["enrollments"]["Row"];
export type Attendance = Database["public"]["Tables"]["attendance"]["Row"];
export type Voucher = Database["public"]["Tables"]["vouchers"]["Row"];
export type LibraryItem = Database["public"]["Tables"]["library_items"]["Row"];
export type Job = Database["public"]["Tables"]["jobs"]["Row"];
export type ServiceRequest = Database["public"]["Tables"]["service_requests"]["Row"];
export type GemEvent = Database["public"]["Tables"]["events"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type FeedbackPost = Database["public"]["Tables"]["feedback_posts"]["Row"];
export type OnlineClass = Database["public"]["Tables"]["online_classes"]["Row"];
