import Theatre from "../models/Theatre.js";
import Show from "../models/Show.js";

// API to get all theatres
export const getTheatres = async (req, res) => {
  try {
    const { includeAll } = req.query;
    const filter = includeAll === 'true' ? {} : { isActive: true };
    const theatres = await Theatre.find(filter).sort({ name: 1 });
    res.json({ success: true, theatres });
  } catch (error) {
    console.error("Error fetching theatres:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to get a single theatre by ID
export const getTheatreById = async (req, res) => {
  try {
    const { id } = req.params;
    const theatre = await Theatre.findById(id);
    if (!theatre) {
      return res.json({ success: false, message: "Theatre not found" });
    }
    res.json({ success: true, theatre });
  } catch (error) {
    console.error("Error fetching theatre by ID:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to add a new theatre (Admin only)
export const addTheatre = async (req, res) => {
  try {
    const { name, location, address, city, state, screen, totalSeats, isActive } = req.body;

    if (!name?.trim()) return res.json({ success: false, message: "Theatre name is required" });
    if (!location?.trim()) return res.json({ success: false, message: "Location is required" });
    if (!address?.trim()) return res.json({ success: false, message: "Address is required" });
    if (!city?.trim()) return res.json({ success: false, message: "City is required" });
    if (!state?.trim()) return res.json({ success: false, message: "State is required" });

    const seats = Number(totalSeats) || 98;
    if (seats <= 0) {
      return res.json({ success: false, message: "Total seats must be a positive number" });
    }

    const screenName = screen?.trim() || "Screen 1";

    // Prevent duplicate theatre entry with same name, city, and screen
    const existing = await Theatre.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
      city: { $regex: new RegExp(`^${city.trim()}$`, 'i') },
      screen: { $regex: new RegExp(`^${screenName}$`, 'i') }
    });

    if (existing) {
      return res.json({
        success: false,
        message: `A theatre with name "${name}" in "${city}" for screen "${screenName}" already exists.`
      });
    }

    const theatre = await Theatre.create({
      name: name.trim(),
      location: location.trim(),
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      screen: screenName,
      totalSeats: seats,
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });

    res.json({ success: true, message: "Theatre added successfully", theatre });
  } catch (error) {
    console.error("Error adding theatre:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to update a theatre (Admin only)
export const updateTheatre = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location, address, city, state, screen, totalSeats, isActive } = req.body;

    const theatre = await Theatre.findById(id);
    if (!theatre) {
      return res.json({ success: false, message: "Theatre not found" });
    }

    if (name !== undefined) theatre.name = name.trim();
    if (location !== undefined) theatre.location = location.trim();
    if (address !== undefined) theatre.address = address.trim();
    if (city !== undefined) theatre.city = city.trim();
    if (state !== undefined) theatre.state = state.trim();
    if (screen !== undefined) theatre.screen = screen.trim();
    if (totalSeats !== undefined) {
      const seats = Number(totalSeats);
      if (seats > 0) theatre.totalSeats = seats;
    }
    if (isActive !== undefined) theatre.isActive = Boolean(isActive);

    await theatre.save();
    res.json({ success: true, message: "Theatre updated successfully", theatre });
  } catch (error) {
    console.error("Error updating theatre:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to delete a theatre (Admin only)
export const deleteTheatre = async (req, res) => {
  try {
    const { id } = req.params;
    const theatre = await Theatre.findById(id);
    if (!theatre) {
      return res.json({ success: false, message: "Theatre not found" });
    }

    // Check if any shows exist for this theatre
    const upcomingShowsCount = await Show.countDocuments({
      theatre: id,
      showDateTime: { $gte: new Date() }
    });

    if (upcomingShowsCount > 0) {
      // Soft-deactivate so historical shows/bookings are preserved
      theatre.isActive = false;
      await theatre.save();
      return res.json({
        success: true,
        message: `Theatre has ${upcomingShowsCount} upcoming show(s). It has been deactivated instead of deleted.`
      });
    }

    await Theatre.findByIdAndDelete(id);
    res.json({ success: true, message: "Theatre deleted successfully" });
  } catch (error) {
    console.error("Error deleting theatre:", error.message);
    res.json({ success: false, message: error.message });
  }
};
