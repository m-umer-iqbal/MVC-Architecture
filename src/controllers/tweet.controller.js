import { isValidObjectId } from "mongoose";
import Tweet from "../models/tweet.model.js";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const createTweet = asyncHandler(async (req, res) => {
     const content = req.body?.content;

     if (typeof content !== "string" || !content.trim()) {
          throw new ApiError(400, "Tweet content is required.");
     }

     const tweet = await Tweet.create({
          content: content.trim(),
          owner: req.user._id,
     });

     const createdTweet = await Tweet.findById(tweet._id).populate(
          "owner",
          "fullname username avatar"
     );

     if (!createdTweet) {
          throw new ApiError(500, "Tweet not created.");
     }

     return res
          .status(201)
          .json(
               new ApiResponse(201, "Tweet created successfully.", createdTweet)
          );
});

const getUserTweets = asyncHandler(async (req, res) => {
     const { userId } = req.params;

     if (!isValidObjectId(userId)) {
          throw new ApiError(400, "User Id is not valid.");
     }

     const user = await User.findById(userId);

     if (!user) {
          throw new ApiError(404, "User does not exist.");
     }

     const tweets = await Tweet.find({ owner: userId })
          .sort({ createdAt: -1 })
          .populate("owner", "fullname username avatar");

     return res
          .status(200)
          .json(
               new ApiResponse(200, "User tweets fetched successfully.", tweets)
          );
});

const updateTweet = asyncHandler(async (req, res) => {
     const { tweetId } = req.params;
     const content = req.body?.content;

     if (!isValidObjectId(tweetId)) {
          throw new ApiError(400, "Tweet Id is not valid.");
     } else if (typeof content !== "string" || !content.trim()) {
          throw new ApiError(400, "Tweet content is required.");
     }

     const tweet = await Tweet.findById(tweetId);

     if (!tweet) {
          throw new ApiError(404, "Tweet does not exist.");
     } else if (tweet.owner.toString() !== req.user._id.toString()) {
          throw new ApiError(
               403,
               "You are not authorized to update this tweet."
          );
     }

     tweet.content = content.trim();
     await tweet.save();

     const updatedTweet = await Tweet.findById(tweetId).populate(
          "owner",
          "fullname username avatar"
     );

     return res
          .status(200)
          .json(
               new ApiResponse(200, "Tweet updated successfully.", updatedTweet)
          );
});

const deleteTweet = asyncHandler(async (req, res) => {
     const { tweetId } = req.params;

     if (!isValidObjectId(tweetId)) {
          throw new ApiError(400, "Tweet Id is not valid.");
     }

     const tweet = await Tweet.findById(tweetId);

     if (!tweet) {
          throw new ApiError(404, "Tweet does not exist.");
     } else if (tweet.owner.toString() !== req.user._id.toString()) {
          throw new ApiError(
               403,
               "You are not authorized to delete this tweet."
          );
     }

     await Tweet.findByIdAndDelete(tweetId);

     return res
          .status(200)
          .json(new ApiResponse(200, "Tweet deleted successfully.", {}));
});

export { createTweet, getUserTweets, updateTweet, deleteTweet };
