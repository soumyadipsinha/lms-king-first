import path from 'path'
import fs from 'fs'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import UserCourseProgress from '../models/userCourseProgressModel'
import Transaction from '../models/transactionModel'
import Course from '../models/courseModel'

dotenv.config()


const modelMap:{[key:string]:any} = {
    transactions: Transaction,
    courses: Course,
    userCourseProgress: UserCourseProgress
}

async function clearCollections() {
    console.log('Clearing exisiting collections..')
    try {
        await Transaction.deleteMany({})
        console.log('Transaction collection cleared')
        await Course.deleteMany({})
        console.log('Courses collection cleared')
        await UserCourseProgress.deleteMany({})
        console.log('Users Course Progresscollection cleared')

    } catch (error) {
        console.error('Error clearing Collections : ', error)
        throw error
    }
}

async function seedData(collectionName: string, filePath: string) {
    const data: { [key: string]: any }[] = JSON.parse(
        fs.readFileSync(filePath, 'utf-8')
    )

    console.log(`Seeding data to collection : ${collectionName}`)

    const Model = modelMap[collectionName as keyof typeof modelMap]
    if (!Model) {
        console.error(`No model found  for collection: ${collectionName}`)
        return;
    }

    try {
        const proccessedData = data.map(item => {
            if (item.dateTime && typeof item.dateTime === 'string') {
                item.dateTime = new Date(item.dateTime)
            }
            if (item.enrollmentDate && typeof item.enrollmentDate === 'string') {
                item.enrollmentDate = new Date(item.enrollmentDate)
            }
            if (item.lastAccessedTimestamp && typeof item.lastAccessedTimestamp === 'string') {
                item.lastAccessedTimestamp = new Date(item.lastAccessedTimestamp)
            }
            if (item.createdAt && typeof item.createdAt === 'string') {
                item.createdAt = new Date(item.createdAt)
            }
            if (item.updatedAt && typeof item.updatedAt === 'string') {
                item.updatedAt = new Date(item.updatedAt)
            }
            if (item.enrollments && Array.isArray(item.enrollments)) {
                item.enrollments = item.enrollments.map((enrollment: any) => ({
                    ...enrollment,
                    enrolledAt: enrollment.enrolledAt ? new Date(enrollment.enrolledAt) : new Date()
                }));
            }
            if (item.sections && Array.isArray(item.sections)) {
                item.sections = item.sections.map((section: any) => ({
                    ...section,
                    chapters: section.chapters?.map((chapter: any) => ({
                        ...chapter,
                        comments: chapter.comments?.map((comment: any) => ({
                            ...comment,
                            timestamp: comment.timestamp ? new Date(comment.timestamp) : new Date()
                        }))
                    }))
                }));
            }

            return item;
        })
        await Model.insertMany(proccessedData);

        console.log(
            "\x1b[32m%s\x1b[0m",
            `Successfully seeded ${proccessedData.length} documents to collection: ${collectionName}`
        )
    } catch (error) {
        console.error(`Error seeding data to ${collectionName}:`, error);
        throw error;
    }
}


export default async function seedMongoDB() {
    try {
        console.log('Starting MongoDB seeding process....')
        // clearing existing data: 
        await clearCollections();

        await new Promise((resolve) => setTimeout(resolve, 1000))

        const seedDataPath = path.join(__dirname, './data')

        if (!fs.existsSync(seedDataPath)) {
            console.log('No seed data directory found . Creating sample data...')
            await createSampleData();
            return;
        }

        const files = fs
            .readdirSync(seedDataPath)
            .filter((file) => file.endsWith('.json'))

        if (files.length === 0) {
            console.log('No JSON seed files found. Creating sample data...')
            await createSampleData()
            return
        }

        for (const file of files) {
            const collectionName = path.basename(file, '.json')
            const filePath = path.join(seedDataPath, file)
            await seedData(collectionName, filePath)

            await new Promise((resolve) => setTimeout(resolve, 500))

            console.log("\x1b[32m%s\x1b[0m", "MongoDB seeding completed successfully!");
        }
    } catch (error) {
        console.error(`Failed to seed MongoDB : ${error}`)
        throw error
    }
}


async function createSampleData() {
    console.log('Creating Sample Data...')
    try {
        const sampleCourse = new Course({
            courseId: "course-001",
            teacherId: "teacher-001",
            teacherName: "John Doe",
            title: "Introduction to Programming",
            description: "Learn the basics of programming",
            category: "Technology",
            image: "",
            price: 9999,
            level: "Beginner",
            status: "Published",
            sections: [
                {
                    sectionId: "section-001",
                    sectionTitle: "Getting Started",
                    sectionDescription: "Introduction to programming concepts",
                    chapters: [
                        {
                            chapterId: "chapter-001",
                            type: "Video",
                            title: "What is Programming?",
                            content: "Introduction to programming concepts",
                            comments: [],
                            video: "https://example.com/video1"
                        },
                        {
                            chapterId: "chapter-002",
                            type: "Text",
                            title: "Setting Up Your Environment",
                            content: "How to set up your development environment",
                            comments: []
                        }
                    ]
                }
            ],
            enrollments: []
        })
        await sampleCourse.save()
        console.log('Sample Couse Created')

        const sampleProgress = new UserCourseProgress({
            userId: "user-001",
            courseId: "course-001",
            enrollmentDate: new Date(),
            overallProgress: 25,
            sections: [
                {
                  sectionId: "section-001",
                  chapters: [
                    {
                      chapterId: "chapter-001",
                      completed: true
                    },
                    {
                      chapterId: "chapter-002",
                      completed: false
                    }
                  ]
                }
              ],
            lastAccessedTimestamp: new Date()
        })

        await sampleProgress.save()
        console.log('Sample Progress Created')

        console.log('\x1b[32m%s\x1b[0m", "Sample data created successfully!')
    } catch (error) {
        console.error(`Failed to create sample data : ${error}`)
    }
}