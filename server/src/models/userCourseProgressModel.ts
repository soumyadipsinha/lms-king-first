import { Schema, model, Document } from "mongoose";

interface ChapterProgress {
  chapterId : string;
  completed: boolean;
}

interface SectionProgress {
  sectionId : string;
  chapters:ChapterProgress[];
}

interface UserCourseProgress extends Document {
  userId: string;
  courseId: string;
  enrollmentDate: Date;
  overallProgress: number;
  sections: SectionProgress[];
  lastAccessedTimestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const chapterProgressSchema = new Schema<ChapterProgress>({
  chapterId: {
    type: String,
    required: true,
  },
  completed: {
    type: Boolean,
    required: true,
    default: false,
  },
});

const sectionProgressSchema = new Schema<SectionProgress>({
  sectionId: {
    type: String,
    required: true,
  },
  chapters:[chapterProgressSchema]
});

const userCourseProgressSchema = new Schema<UserCourseProgress>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    courseId: {
      type: String,
      required: true,
      index: true,
    },
    enrollmentDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    overallProgress: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 100,
    },
    sections: [sectionProgressSchema],
    
    lastAccessedTimestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);
userCourseProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

const UserCourseProgress =  model<UserCourseProgress>(
  "UserCourseProgress",
  userCourseProgressSchema
);
export default UserCourseProgress;
