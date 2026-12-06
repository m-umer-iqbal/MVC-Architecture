import Video from "../models/video.model.js";
import Subscription from "../models/subscription.model.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const getChannelStats = asyncHandler(async (req, res) => {
     const channelId = req.user._id;

     const [videoStats, totalSubscribers] = await Promise.all([
          Video.aggregate([
               {
                    $match: {
                         owner: channelId,
                    },
               },
               {
                    $lookup: {
                         from: "likes",
                         localField: "_id",
                         foreignField: "video",
                         as: "videoLikes",
                    },
               },
               {
                    $group: {
                         _id: null,
                         totalViews: { $sum: "$views" },
                         totalVideos: { $sum: 1 },
                         totalLikes: { $sum: { $size: "$videoLikes" } },
                    },
               },
               {
                    $project: {
                         _id: 0,
                         totalViews: 1,
                         totalVideos: 1,
                         totalLikes: 1,
                    },
               },
          ]),
          Subscription.countDocuments({ channel: channelId }),
     ]);

     const stats = videoStats[0] ?? {
          totalViews: 0,
          totalVideos: 0,
          totalLikes: 0,
     };

     return res.status(200).json(
          new ApiResponse(200, "Channel stats fetched successfully.", {
               ...stats,
               totalSubscribers,
          })
     );
});

const getChannelVideos = asyncHandler(async (req, res) => {
     const videos = await Video.find({ owner: req.user._id })
          .sort({ createdAt: -1 })
          .populate("owner", "fullname username avatar");

     return res
          .status(200)
          .json(
               new ApiResponse(
                    200,
                    "Channel videos fetched successfully.",
                    videos
               )
          );
});

export { getChannelStats, getChannelVideos };
