import { isValidObjectId } from "mongoose";
import User from "../models/user.model.js";
import Subscription from "../models/subscription.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const getUserById = async (userId, label) => {
     if (!isValidObjectId(userId)) {
          throw new ApiError(400, `${label} Id is not valid.`);
     }

     const user = await User.findById(userId);

     if (!user) {
          throw new ApiError(404, `${label} does not exist.`);
     }

     return user;
};

const toggleSubscription = asyncHandler(async (req, res) => {
     const { channelId } = req.params;

     await getUserById(channelId, "Channel");

     const existingSubscription = await Subscription.findOne({
          subscriber: req.user._id,
          channel: channelId,
     });

     if (existingSubscription) {
          await Subscription.findByIdAndDelete(existingSubscription._id);

          return res.status(200).json(
               new ApiResponse(200, "Channel unsubscribed successfully.", {
                    isSubscribed: false,
               })
          );
     }

     await Subscription.create({
          subscriber: req.user._id,
          channel: channelId,
     });

     return res.status(200).json(
          new ApiResponse(200, "Channel subscribed successfully.", {
               isSubscribed: true,
          })
     );
});

const getUserChannelSubscribers = asyncHandler(async (req, res) => {
     const { channelId } = req.params;

     await getUserById(channelId, "Channel");

     const subscribers = await Subscription.find({ channel: channelId })
          .sort({ createdAt: -1 })
          .populate("subscriber", "fullname username avatar");

     return res
          .status(200)
          .json(
               new ApiResponse(
                    200,
                    "Channel subscribers fetched successfully.",
                    subscribers
               )
          );
});

const getSubscribedChannels = asyncHandler(async (req, res) => {
     const { subscriberId } = req.params;

     await getUserById(subscriberId, "Subscriber");

     const channels = await Subscription.find({ subscriber: subscriberId })
          .sort({ createdAt: -1 })
          .populate("channel", "fullname username avatar");

     return res
          .status(200)
          .json(
               new ApiResponse(
                    200,
                    "Subscribed channels fetched successfully.",
                    channels
               )
          );
});

export { toggleSubscription, getUserChannelSubscribers, getSubscribedChannels };
