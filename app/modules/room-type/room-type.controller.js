const roomtypeModel = require('./room-type.model');
const hotalModel = require("../hotal/hotal.model");

exports.createRoomType = async (req, res) => {
  try {
    const { hotal_id, branch, bed_type, price, max_person } = req.body;
    console.log("req.body", req.body);


    
    if (  !bed_type || !price || !max_person) {
      return res.status(400).json({ message: 'fields are required' });
    }
   
    // Call model function
    const newRoom = await roomtypeModel.createRoomType( hotal_id, branch, bed_type, price, max_person);
    console.log("newRoom",newRoom);

    res.status(201).json({
      message: 'Room type added successfully',
      data: newRoom
    });
  } catch (error) {
    console.error('Error adding room:', error.message);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};


exports.getRoomTypesByHotelBranch = async (req, res) => {
  try {
    const { hotelId, branchId } = req.params;

    if (!hotelId || !branchId) {
      return res.status(400).json({
        message: 'Hotel ID and Branch ID are required'
      });
    }

    const roomTypes = await roomtypeModel.getRoomTypesByHotelBranch(hotelId, branchId);

    return res.status(200).json({
      message: 'Room types fetched successfully',
      data: roomTypes
    });

  } catch (error) {
    console.error('Room type fetch error:', error);
    return res.status(500).json({
      message: 'Server error'
    });
  }
};

exports.getAllRoomtype = async (req, res) => {
  try {
    const limit = Math.max(1, parseInt(req.query.limit) || 5);
    const offset = Math.max(0, parseInt(req.query.offset) || 0);

    const sortBy = req.query.sortBy || 'id';
    const sortOrder = req.query.sortOrder?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    const { roomtypes, totalCount } =
      await roomtypeModel.getAllRoomTypesWithHotel(limit, offset, sortBy, sortOrder);

    if (roomtypes.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No room types found',
        data: [],
        pagination: {
          total: totalCount,
          limit,
          offset,
          hasMore: false
        }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Room types fetched successfully',
      data: roomtypes,
      pagination: {
        total: totalCount,
        limit,
        offset,
        hasMore: offset + roomtypes.length < totalCount
      }
    });

  } catch (error) {
    console.error('Error fetching room types:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch room types'
    });
  }
};


exports.deleteRooms = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: 'Room ID is required' });
    }

    const deleted = await roomtypeModel.deleteRoom(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Room not found or already deleted' });
    }

    res.status(200).json({
      message: 'Room deleted successfully',
      data: deleted
    });
  } catch (error) {
    console.error('Error deleting room:', error.message);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

exports.getRoomTypeByID = async (req, res) => {
  try {
    const { roomId } = req.params;
    console.log("roomId", roomId);

    if (!roomId) {
      return res.status(400).json({
        message: "Room type ID is required",
      });
    }

    const roomType = await roomtypeModel.getRoomTypeById(roomId);

    if (!roomType) {
      return res.status(404).json({
        message: "Room type not found",
      });
    }

    return res.status(200).json({
      message: "Room type fetched successfully",
      data: roomType,
    });

  } catch (error) {
    console.error('Error fetching room type:', error);
    return res.status(500).json({
      message: "Server error",
    });
  }
};

exports.updateRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    if (!roomId) {
      return res.status(400).json({ message: "Invalid room ID" });
    }

    const { bed_type, price, max_person } = req.body;

    const room = await roomtypeModel.updateRoomType(
      bed_type,
      price,
      max_person,
      roomId
    );

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    return res.status(200).json({
      message: "Room updated successfully",
      data: room,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error while updating Room",
      error: error.message,
    });
  }
};
