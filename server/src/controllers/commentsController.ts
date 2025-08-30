import { getAuth } from '@clerk/express'
import { Request, Response } from 'express'
import Course from '../models/courseModel'
import { v4 as uuidv4 } from 'uuid'

export const addComment = async (req:Request, res:Response)=>{
  const { courseId, sectionId,chapterId } = req.params
  const { userId, text } =req.body
  const auth = getAuth(req)

  if(!auth || auth.userId !== userId){
     res.status(403).json(
        {
            message:"User not authorized"
        }
    )
    return;
  }

  try {
    const course = await Course.findOne({courseId})
    if(!course){
        res.status(404).json(
            {
                message:"Course not found"
            }
        )
        return;
    }
    const section = course.sections.find(s=>s.sectionId === sectionId)
    if(!section){
        res.status(404).json(
            {
                message:"Section not found"
            }
        )
        return;
    }
    const chapter = section.chapters.find(c=>c.chapterId === chapterId)
    if(!chapter){
        res.status(404).json(
            {
                message:"Chapter not found"
            }
        )
        return;
    }

    const newComment =({
        commentId: uuidv4(),
        userId,
        text,
        timestamp:new Date()
    } as any)
    chapter.comments.push(newComment)
    await course.save()
  } catch (error) {
    res.status(500).json(
        {
            message:"Error adding comments",
            error
        }
    )
    return;
  }
}

export const editComment = async (req:Request, res:Response):Promise<void>=>{
    const { courseId , sectionId, chapterId, commentId } =req.params
    const { userId, text } =req.body
    const auth = getAuth(req)
   try {
     if(!courseId || !sectionId || !chapterId || !commentId){
         res.status(400).json(
             {
                 message:"Fields are missing from params"
             }
         )
         return;
     }
     if(auth.userId !== userId){
         res.status(403).json(
             {
                 message:"User not authorized"
             }
         )
         return;
     }

     const course = await Course.findOne({ courseId })
     if(!course){
        res.status(404).json(
            {
                message:"Course not found"
            }
        )
        return;
     }

     const section = course.sections.find(s=>s.sectionId === sectionId)
     if(!section){
        res.status(404).json(
            {
                message:"Section not found"
            }
        )
        return;
     }
     const chapter = section.chapters.find(c=>c.chapterId === chapterId)
     if(!chapter){
        res.status(404).json(
            {
                message:"Chapter not found"
            }
        )
        return;
     }
     const comment = chapter.comments.find(c=>c.commentId === commentId)
     if(!comment){
        res.status(404).json(
            {
                message:"Comment not found"
            }
        )
        return;
     }

     if(comment.userId !== userId){
        res.status(403).json(
            {
                message:"User not authorized to edit this comment "
            }
        )
        return;
     }
     comment.text = text 
     await course.save()
     res.status(200).json(
        {
            message:"Comment edited successfully"
        }
     )
   } catch (error) {
        res.status(500).json(
            {
                message:"Error while editing comment",
                error
            }
        )
   }
}

export const deleteComment = async (req:Request ,res:Response):Promise<void>=>{
    const { courseId, sectionId, chapterId, commentId } = req.params
    const { userId } = getAuth(req)

    try {
        const course = await Course.findOne({ courseId})
        if(!course){
            res.status(404).json(
                {
                    message:"Course not found"
                }
            )
            return;
        }
    
        const section = course.sections.find(s=>s.sectionId === sectionId)
        if(!section){
            res.status(404).json(
                {
                    message:"Section not found"
                }
            )
            return;
        }
        const chapter = section.chapters.find(c=>c.chapterId === chapterId)
        if(!chapter){
            res.status(404).json(
                {
                    message:"Chapter not found"
                }
            )
            return;
        }
        
        const comment =chapter.comments.find(c=>c.commentId === commentId)
        if(!comment){
            res.status(404).json(
                {
                    message:"Comment not found"
                }
            )
            return;
        }
        if(comment.userId !== userId && course.teacherId !== userId){
            res.status(403).json(
                {
                    message:"User not authorized not delete this comment"
                }
            )
            return;
        }
    
        chapter.comments = chapter.comments.filter(c=>c.commentId !== commentId)
        await course.save()
    
        res.status(200).json(
            {
                message:"Comment deleted successfully"
            }
        )
    } catch (error) {
        res.status(500).json(
            {
                message:"Error while deleting message",
                error
            }
        )
    }
}