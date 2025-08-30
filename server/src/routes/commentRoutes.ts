import { requireAuth } from '@clerk/express';
import { Router } from 'express'
import { addComment, deleteComment, editComment } from '../controllers/commentsController';

const router =  Router()


router.post(
    "/:courseId/sections/:sectionId/chapters/:chapterId/comments",
    requireAuth(),
    addComment
  );
  
  router.put(
    "/:courseId/sections/:sectionId/chapters/:chapterId/comments/:commentId",
    requireAuth(),
    editComment
  );
  
  router.delete(
    "/:courseId/sections/:sectionId/chapters/:chapterId/comments/:commentId",
    requireAuth(),
    deleteComment
  );