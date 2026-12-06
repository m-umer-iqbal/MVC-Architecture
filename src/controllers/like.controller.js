import { isValidObjectId } from "mongoose";
import Comment from "../models/comment.model.js";
import Like from "../models/like.model.js";
import Tweet from "../models/tweet.model.js";
import Video from "../models/video.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const toggleLike = async (req, res, targetId, field, Model, label) => {
     if (!isValidObjectId(targetId)) {
          throw new ApiError(400, `${label} Id is not valid.`);
     }

     const target = await Model.findById(targetId);

     if (!target) {
          throw new ApiError(404, `${label} does not exist.`);
     }

     const existingLike = await Like.findOne({
          likedBy: req.user._id,
          [field]: targetId,
     });

     if (existingLike) {
          await Like.findByIdAndDelete(existingLike._id);

          return res.status(200).json(
               new ApiResponse(200, `${label} like removed successfully.`, {
                    isLiked: false,
               })
          );
     }

     await Like.create({
          likedBy: req.user._id,
          [field]: targetId,
     });

     return res.status(200).json(
          new ApiResponse(200, `${label} liked successfully.`, {
               isLiked: true,
          })
     );
};

const toggleVideoLike = asyncHandler(async (req, res) => {
     return toggleLike(req, res, req.params.videoId, "video", Video, "Video");
});

const toggleCommentLike = asyncHandler(async (req, res) => {
     return toggleLike(
          req,
          res,
          req.params.commentId,
          "comment",
          Comment,
          "Comment"
     );
});

const toggleTweetLike = asyncHandler(async (req, res) => {
     return toggleLike(req, res, req.params.tweetId, "tweet", Tweet, "Tweet");
});

const getLikedVideos = asyncHandler(async (req, res) => {
     const likes = await Like.find({
          likedBy: req.user._id,
          video: { $exists: true },
     })
          .sort({ createdAt: -1 })
          .select("video")
          .populate({
               path: "video",
               populate: {
                    path: "owner",
                    select: "fullname username avatar",
               },
          });

     const videos = likes.map((like) => like.video).filter(Boolean);

     return res
          .status(200)
          .json(
               new ApiResponse(
                    200,
                    "Liked videos fetched successfully.",
                    videos
               )
          );
});

export { toggleCommentLike, toggleTweetLike, toggleVideoLike, getLikedVideos };
