import { Schema, model, Document } from "mongoose";

interface Comment extends Document{
  commentId: string, 
  userId: string,
  text: string, 
  timestamp: Date,
}

interface Chapter {
  chapterId: string,
  type:'Text'|'Quiz'|'Video',
  title: string,
  content: string,
  comments: Comment[]
  video?: string
}

interface Section {
  sectionId: string,
  sectionTitle: string,
  sectionDescription?: string,
  chapters: Chapter[]
}

interface Enrollment {
  userId: string,
  enrolledAt: Date,
}

interface Course extends Document{
  courseId: string, 
  teacherId: string, 
  teacherName: string,
  title: string,
  description?: string,
  category: string,
  image?: string,
  price?: number,
  level: 'Beginner'|'Intermediate'|'Advanced',
  status: 'Draft'|'Published',
  sections: Section[],
  enrollments: Enrollment[],
  createdAt: Date,
  updateAt: Date,
}

const commentSchema = new Schema<Comment>({
  commentId: {
    type: String,
    required: true,
  },
  userId: {
    type: String,
    required: true,
    index: true,
  },
  text: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
});
const enrollmentSchema = new Schema<Enrollment>({
  userId: {
    type: String,
    required: true,
  },
  enrolledAt: {
    type: Date,
    default: Date.now,
  },
});
const chapterSchema = new Schema<Chapter>({
  chapterId: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["Text", "Quiz", "Video"],
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  comments:[commentSchema],
  video: {
    type: String,
  },
});

const sectionSchema = new Schema<Section>({
  sectionId: {
    type: String,
    required: true,
  },
  sectionTitle: {
    type: String,
    required: true,
  },
  sectionDescription: {
    type: String,
  },
  chapters:[chapterSchema],
});

const courseSchema = new Schema<Course>(
  {
    courseId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    teacherId: {
      type: String,
      required: true,
      index: true,
    },
    teacherName: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      index: true,
    },
    description: {
      type: String,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    image: {
      type: String,
    },
    price: {
      type: Number,
      min:0,
    },
    level: {
      type: String,
      required: true,
      enum: ["Beginner", "Intermediate", "Advanced"],
      index: true
    },
    status: {
      type: String,
      required: true,
      enum: ["Draft", "Published"],
    },
    sections: [sectionSchema],
    enrollments:[enrollmentSchema]
  },
  {
    timestamps: true,
  }
);
courseSchema.index({ status: 1, category: 1 });
courseSchema.index({ teacherId: 1, status: 1 });
courseSchema.index({ title: "text", description: "text" })

const Course = model("Course", courseSchema);
export default Course;
