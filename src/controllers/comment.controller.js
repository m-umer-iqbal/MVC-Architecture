import { isValidObjectId } from "mongoose";
import Comment from "../models/comment.model.js";
import Video from "../models/video.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const getVideoComments = asyncHandler(async (req, res) => {
     const { videoId } = req.params;
     const { page = 1, limit = 10 } = req.query;

     if (!isValidObjectId(videoId)) {
          throw new ApiError(400, "Video Id is not valid.");
     }

     const video = await Video.findById(videoId);

     if (!video) {
          throw new ApiError(404, "Video does not exist.");
     }

     const pageNumber = Number(page);
     const pageLimit = Number(limit);

     if (!Number.isInteger(pageNumber) || pageNumber < 1) {
          throw new ApiError(400, "Page must be a positive integer.");
     } else if (!Number.isInteger(pageLimit) || pageLimit < 1) {
          throw new ApiError(400, "Limit must be a positive integer.");
     }

     const comments = await Comment.aggregatePaginate(
          Comment.aggregate([
               {
                    $match: {
                         video: video._id,
                    },
               },
               {
                    $sort: {
                         createdAt: -1,
                    },
               },
               {
                    $lookup: {
                         from: "users",
                         localField: "owner",
                         foreignField: "_id",
                         as: "owner",
                         pipeline: [
                              {
                                   $project: {
                                        fullname: 1,
                                        username: 1,
                                        avatar: 1,
                                   },
                              },
                         ],
                    },
               },
               {
                    $unwind: "$owner",
               },
          ]),
          {
               page: pageNumber,
               limit: pageLimit,
          }
     );

     return res
          .status(200)
          .json(
               new ApiResponse(200, "Comments fetched successfully.", comments)
          );
});

const addComment = asyncHandler(async (req, res) => {
     const { videoId } = req.params;
     const { content } = req.body;

     if (!isValidObjectId(videoId)) {
          throw new ApiError(400, "Video Id is not valid.");
     } else if (typeof content !== "string" || !content.trim()) {
          throw new ApiError(400, "Comment content is required.");
     }

     const video = await Video.findById(videoId);

     if (!video) {
          throw new ApiError(404, "Video does not exist.");
     }

     const comment = await Comment.create({
          content: content.trim(),
          video: video._id,
          owner: req.user._id,
     });

     const createdComment = await Comment.findById(comment._id).populate(
          "owner",
          "fullname username avatar"
     );

     return res
          .status(201)
          .json(
               new ApiResponse(
                    201,
                    "Comment added successfully.",
                    createdComment
               )
          );
});

const updateComment = asyncHandler(async (req, res) => {
     const { commentId } = req.params;
     const { content } = req.body;

     if (!isValidObjectId(commentId)) {
          throw new ApiError(400, "Comment Id is not valid.");
     } else if (typeof content !== "string" || !content.trim()) {
          throw new ApiError(400, "Comment content is required.");
     }

     const comment = await Comment.findById(commentId);

     if (!comment) {
          throw new ApiError(404, "Comment does not exist.");
     } else if (comment.owner.toString() !== req.user._id.toString()) {
          throw new ApiError(
               403,
               "You are not authorized to update this comment."
          );
     }

     comment.content = content.trim();
     await comment.save();

     const updatedComment = await Comment.findById(commentId).populate(
          "owner",
          "fullname username avatar"
     );

     return res
          .status(200)
          .json(
               new ApiResponse(
                    200,
                    "Comment updated successfully.",
                    updatedComment
               )
          );
});

const deleteComment = asyncHandler(async (req, res) => {
     const { commentId } = req.params;

     if (!isValidObjectId(commentId)) {
          throw new ApiError(400, "Comment Id is not valid.");
     }

     const comment = await Comment.findById(commentId);

     if (!comment) {
          throw new ApiError(404, "Comment does not exist.");
     } else if (comment.owner.toString() !== req.user._id.toString()) {
          throw new ApiError(
               403,
               "You are not authorized to delete this comment."
          );
     }

     await Comment.findByIdAndDelete(commentId);

     return res
          .status(200)
          .json(new ApiResponse(200, "Comment deleted successfully.", {}));
});

export { getVideoComments, addComment, updateComment, deleteComment };
