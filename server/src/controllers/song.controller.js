import {
  createSong as createSongService,
  deleteSong as deleteSongService,
  getSongBySlug as getSongBySlugService,
  getSongs as getSongsService,
  getSongsByAlphabet as getSongsByAlphabetService,
  updateSong as updateSongService,
} from "../services/song.service.js";

// Handle common errors
const handleError = (res, error, message) => {
  console.error(message, error);

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid song data.",
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A song with this unique value already exists.",
    });
  }

  return res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
};

// Create song
export const createSong = async (req, res) => {
  try {
    const song = await createSongService(req.body, req.file);

    return res.status(201).json({
      success: true,
      message: "Song created successfully.",
      song,
    });
  } catch (error) {
    return handleError(res, error, "Create song failed:");
  }
};

// Get all songs with search and pagination
export const getSongs = async (req, res) => {
  try {
    const result = await getSongsService(req.validatedQuery);

    return res.status(200).json({
      success: true,
      pagination: {
        currentPage: result.page,
        totalPages: result.totalPages,
        totalSongs: result.totalDocs,
        limit: result.limit,
        hasNextPage: result.hasNextPage,
        hasPrevPage: result.hasPrevPage,
      },
      songs: result.docs,
    });
  } catch (error) {
    return handleError(res, error, "Fetch songs failed:");
  }
};


// Get song by slug
export const getSongBySlug = async (req, res) => {
  try {
    const song = await getSongBySlugService(req.params.slug);

    if (!song) {
      return res.status(404).json({
        success: false,
        message: "Song not found.",
      });
    }

    return res.status(200).json({
      success: true,
      song,
    });
  } catch (error) {
    return handleError(res, error, "Fetch song failed:");
  }
};

// Update song
export const updateSong = async (req, res) => {
  try {
    const song = await updateSongService(req.params.id, req.body, req.file);

    if (!song) {
      return res.status(404).json({
        success: false,
        message: "Song not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Song updated successfully.",
      song,
    });
  } catch (error) {
    return handleError(res, error, "Update song failed:");
  }
};


// Delete song
export const deleteSong = async (req, res) => {
  try {
    const song = await deleteSongService(req.params.id);

    if (!song) {
      return res.status(404).json({
        success: false,
        message: "Song not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Song deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error, "Delete song failed:");
  }
};

// Get songs by starting letter
export const getSongsByAlphabet = async (req, res) => {
  try {
    const result = await getSongsByAlphabetService(
      req.params.letter,
      req.validatedQuery,
    );

    return res.status(200).json({
      success: true,
      pagination: {
        currentPage: result.page,
        totalPages: result.totalPages,
        totalSongs: result.totalDocs,
        limit: result.limit,
        hasNextPage: result.hasNextPage,
        hasPrevPage: result.hasPrevPage,
      },
      songs: result.docs,
    });
  } catch (error) {
    return handleError(res, error, "Fetch alphabet songs failed:");
  }
};