export interface Category {
  id: string
  name: string
  description: string
}

export interface Instructor {
  id: string
  name: string
  title: string
  bio: string
  rating: number
  totalStudents: number
  totalCourses: number
}

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced'

export interface Course {
  id: string
  slug: string
  title: string
  subtitle: string
  description: string
  category: string
  level: CourseLevel
  durationHours: number
  rating: number
  reviewsCount: number
  price: number
  instructorId: string
  featured: boolean
}

export interface LessonResource {
  title: string
  url: string
}

export interface Lesson {
  id: string
  courseId: string
  title: string
  order: number
  durationMinutes: number
  summary: string
  resources: LessonResource[]
}

export interface Review {
  id: string
  courseId: string
  learnerName: string
  rating: number
  comment: string
  createdAt: string
}
