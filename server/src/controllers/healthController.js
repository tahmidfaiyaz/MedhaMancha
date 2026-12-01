const getHealth = (req, res) => {
    res.status(200).json({
        success: true,
        message: "MedhaMancha server is running"
    });
};

module.exports = { getHealth };