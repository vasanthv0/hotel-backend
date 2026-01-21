
const RoomModel = require('./rooms.model');
const roomtypeModel = require('../room-type/room-type.model');


exports.createRooms = async (req, res) => {
  try {
    const { hotel_id ,branch_id, floor ,room_no, room_type_id ,ac_type, description,roomstatus } = req.body;

    // Basic validation
    if (!floor || !room_no || !hotel_id || !branch_id ||!room_type_id || !ac_type||!roomstatus ) {
      return res.status(400).json({ message: 'fields are required' });
    }
    // const checkroom = await RoomModel.checkRoomExists(hotel_id , branch_id, room_no); 
    // Check if room already exists before creating
    const existingRoom = await RoomModel.checkRoomExists(hotel_id, branch_id, room_no,floor);
    if (existingRoom) {
      return res.status(409).json({ message: 'Room with this number already exists' });
    }
    
    // Call model function
    const newRoom = await RoomModel.addRoom(hotel_id ,branch_id, floor ,room_no, room_type_id ,ac_type, description,roomstatus);

    res.status(201).json({
      message: 'Room added successfully',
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

    const roomTypes = await RoomModel.getRoomTypesByHotelBranch(hotelId, branchId);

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



exports.getAllRooms = async (req, res) => {
  try {
    // Parse pagination parameters with validation
    const limit = Math.max(1, parseInt(req.query.limit) || 5);
    const offset = Math.max(0, parseInt(req.query.offset) || 0);

    // Add sorting parameters
    const sortBy = req.query.sortBy || 'id';
    const sortOrder = req.query.sortOrder?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    // Get total count and rooms
    const { rooms, totalCount } = await RoomModel.getAllRooms(limit, offset);


    if (rooms.length === 0) {
      return res.status(200).json({ 
        success: true,
        message: 'No rooms found', 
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
      message: 'Rooms fetched successfully',
      data: rooms,
      pagination: {
        total: totalCount,
        limit,
        offset,
        hasMore: offset + rooms.length < totalCount
      }
    });
  } catch (error) {
    console.error('Error fetching rooms:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rooms',
      error: error.message
    });
  }
};


exports.getRoomById = async (req, res) => {
  try {
    const { roomId } = req.params;
    // console.log(roomId);

    if (!roomId) {
      return res.status(400).json({ message: 'Room ID is required' });
    }

    const room = await RoomModel.getRoomById(roomId);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    const hotal_id=room.hotal_id;
    const branch_id=room.branch_id;

    //GET ROOM TYPE IN ROOM TYPE MODEL
    const roomtype = await roomtypeModel.getRoomTypesByHotelAndBranch(hotal_id,branch_id);
    // console.log(roomtype);

    res.status(200).json({
      message: 'Room fetched successfully',
      data: room,
      data1: roomtype
    });
  } catch (error) {
    console.error('Error fetching room by ID:', error.message);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};
exports.updateRooms = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { floor,room_no,ac_type,bedtype, description } = req.body;

    if (!roomId) {
      return res.status(400).json({ message: 'Room ID is required' });
    }

    // // Fetch existing room
    // const existingRoom = await RoomModel.getRoomById(id);
    // if (!existingRoom) {
    //   return res.status(404).json({ message: 'Room not found' });
    // }

    // Update room
    const updatedRoom = await RoomModel.updateRoom(
      floor,room_no,ac_type,bedtype, description, roomId);

    res.status(200).json({
      message: 'Room updated successfully',
      data: updatedRoom
    });
  } catch (error) {
    console.error('Error updating room:', error.message);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};
exports.deleteRooms = async (req, res) => {
  try {
    const { id } = req.params;
    

    if (!id) {
      return res.status(400).json({ message: 'Room ID is required' });
    }

    const deleted = await RoomModel.deleteRoom(id);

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

exports.getRoomsByHotelBranch = async (req, res) => {
  try {
    const { hid, bid } = req.params;

    if (!hid || !bid) {
      return res.status(400).json({
        status: false,
        message: 'Hotel ID and Branch ID are required'
      });
    }

    const rooms = await RoomModel.getRoomsByHotelBranch(hid, bid);

    return res.status(200).json({
      status: true,
      message: 'Rooms fetched successfully',
      data: rooms
    });

  } catch (error) {
    console.error('[Controller] getRoomsByHotelBranch:', error.message);

    return res.status(500).json({
      status: false,
      message: 'Internal server error'
    });
  }
};



