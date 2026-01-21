const hotalModel = require("./hotal.model");

exports.createHotal = async (req, res) => {
  try {
    const {
      h_name,
      branch,
      o_name,
      o_gmail,
      o_phone,
      city,
      district,
      state,
      buy_date,
      address,
      purchase,
      license,
      payment,
    } = req.body;

    // Check required fields
    if (
      !h_name ||
      !branch ||
      !o_name ||
      !o_gmail ||
      !o_phone ||
      !city ||
      !district ||
      !state ||
      !buy_date ||
      !address ||
      !purchase ||
      !license ||
      !payment
    ) {
      return res.status(400).json({
        status: false,
        message: "Please fill all the required fields",
      });
    }

    const result = await hotalModel.createHotal(
      h_name,
      branch,
      o_name,
      o_gmail,
      o_phone,
      city,
      district,
      state,
      buy_date,
      address,
      purchase,
      license,
      payment
    );

    return res.status(200).json({
      status: true,
      message: "Hotel created successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Error while creating hotel",
      error: error.message,
    });
  }
};

exports.getAllHotal = async (req, res) => {
  try {
    const response = await hotalModel.getAllHotal();

    if (!response.status) {
      return res.status(400).json({
        message: response.message,
        error: response.error,
      });
    }

    return res.status(200).json({
      message: response.message,
      data: response.data,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error while fetching hotels",
      error: error.message,
    });
  }
};

exports.getHotalByID = async (req, res) => {
  try {
    const { id } = req.params;
    // console.log('Hotal ID:', id);

    if (!id) {
      return res.status(400).json({
        message: "Invalid hotal ID",
      });
    }

    const hotal = await hotalModel.getHotalById(id);
    // console.log('Hotal:', hotal);

    if (!hotal) {
      return res.status(404).json({
        message: "Hotal not found",
      });
    }

    return res.status(200).json({
      message: "Hotal fetched successfully",
      data: hotal,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error while fetching hotal",
      error: error.message,
    });
  }
};

exports.updateHotal = async (req, res) => {
  try {
    const { id } = req.params;
    // console.log("hotal_id:", id);

    if (!id) {
      return res.status(400).json({ message: "Invalid hotal ID" });
    }

    const {
      name,
      branch,
      oname,
      ogmail,
      ophone,
      city,
      district,
      state,
      buy_date,
      address,
      purchase,
      license,
      payment,
    } = req.body;

    const hotal = await hotalModel.updateHotal(
      id,
      name,
      branch,
      oname,
      ogmail,
      ophone,
      city,
      district,
      state,
      buy_date,
      address,
      purchase,
      license,
      payment
    );

    return res.status(200).json({
      message: "Hotel updated successfully",
      data: hotal,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error while updating hotel",
      error: error.message,
    });
  }
};

exports.deleteHotal = async (req, res) => {
  try {
    const { id } = req.params;
    const hotal = await hotalModel.deleteHotal(id);
    return res.status(200).json({
      message: "hotal deleted successfully",
      hotal,
    });
  } catch (error) {
    return res.status(500).json({
      message: "error while deleting hotal",
      error,
    });
  }
};
