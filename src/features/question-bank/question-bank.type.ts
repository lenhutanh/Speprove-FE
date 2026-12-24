import type {
  CONTENT_STATUS,
  ContentDifficulty,
  ContentStatus,
  Part2Category,
  PART_KIND,
  PartKind,
} from '@/constants'

export interface TopicType {
  id: string
  name: string
  slug: string
  difficulty: ContentDifficulty
  status: ContentStatus
  /** Active questions of the topic, only in the list */
  questionCount?: number
  createdAt?: string
  updatedAt?: string
}

export interface QuestionType {
  id: string
  content: string
  part: PartKind
  status: ContentStatus
  topicId?: string
  topicName?: string
  parentId?: string
  parentContent?: string
  category?: Part2Category
  difficulty?: ContentDifficulty
  bulletPoints?: string[]
  createdAt?: string
  updatedAt?: string
}

export interface TopicListQuery {
  page?: number
  limit?: number
  search?: string
  status?: ContentStatus
  difficulty?: ContentDifficulty
}

export interface QuestionListQuery {
  page?: number
  limit?: number
  search?: string
  part?: PartKind
  topicId?: string
  parentId?: string
  category?: Part2Category
  difficulty?: ContentDifficulty
  status?: ContentStatus
}

export type QuestionScope =
  | { part: typeof PART_KIND.ONE; topicId: string }
  | { part: typeof PART_KIND.THREE; parentId: string }

export interface TopicPayload {
  name: string
  difficulty: ContentDifficulty
}

export interface SetStatusPayload {
  status: Exclude<ContentStatus, typeof CONTENT_STATUS.DRAFT>
}

export interface ActivateDraftsPayload {
  part: typeof PART_KIND.ONE | typeof PART_KIND.THREE
  topicId?: string
  parentId?: string
}

export interface ActivateDraftsReport {
  activated: number
}

export type CreateQuestionPayload =
  | { part: 1; content: string; topicId: string }
  | {
      part: 2
      content: string
      category: Part2Category
      difficulty: ContentDifficulty
      bulletPoints: string[]
    }
  | { part: 3; content: string; parentId: string }

export interface UpdateQuestionPayload {
  content?: string
  topicId?: string
  parentId?: string
  category?: Part2Category
  difficulty?: ContentDifficulty
  bulletPoints?: string[]
}

export type ImportQuestionsPayload =
  | { part: 1; topicId: string; contents: string[] }
  | { part: 3; parentId: string; contents: string[] }
  | {
      part: 2
      cueCards: {
        content: string
        category: Part2Category
        difficulty?: ContentDifficulty
        bulletPoints: string[]
      }[]
    }

export interface ImportTopicsPayload {
  names: string[]
  difficulty: ContentDifficulty
}

export interface ImportQuestionsReport {
  created: number
  reused: number
}
