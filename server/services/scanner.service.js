const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
require('colors');

const scannerMapping = [
    { port: 'COM7', desk_no: 20 , position: 1},
    { port: 'COM6', desk_no: 11 , position: 2},
];


const initScannerService = (io) => {

    const playingCard = {
        1010: "S1",
        1020: "S2",
        1030: "S3",
        1040: "S4",
        1050: "S5",
        1060: "S6",
        1070: "S7",
        1080: "S8",
        1090: "S9",
        1100: "S10",
        1110: "SJ",
        1120: "SQ",
        1130: "SK",
        2010: "H1",
        2020: "H2",
        2030: "H3",
        2040: "H4",
        2050: "H5",
        2060: "H6",
        2070: "H7",
        2080: "H8",
        2090: "H9",
        2100: "H10",
        2110: "HJ",
        2120: "HQ",
        2130: "HK",
        3010: "C1",
        3020: "C2",
        3030: "C3",
        3040: "C4",
        3050: "C5",
        3060: "C6",
        3070: "C7",
        3080: "C8",
        3090: "C9",
        3100: "C10",
        3110: "CJ",
        3120: "CQ",
        3130: "CK",
        4010: "D1",
        4020: "D2",
        4030: "D3",
        4040: "D4",
        4050: "D5",
        4060: "D6",
        4070: "D7",
        4080: "D8",
        4090: "D9",
        4100: "D10",
        4110: "DJ",
        4120: "DQ",
        4130: "DK",
    };
    
    scannerMapping.forEach((config) => {
        const port = new SerialPort({
            path: config.port,
            baudRate: 9600,
            autoOpen: false,
        });

        const parser = port.pipe(new ReadlineParser({ delimiter: '\r' }));

        port.open((err) => {
            if (err) {
                console.error(`Scanner Error opening ${config.port} for Desk ${config.desk_no}: ${err.message}`);
                return;
            }
        });

        parser.on('data', (data) => {
            cardCode = playingCard[data]
            if (!cardCode) return;

            console.warn(`Scan Detected Desk: ${config.desk_no} | Code: ${cardCode}`);

            io.emit(`desk:${config.desk_no}:rawScan`, {
                cardCode,
                position: config.position,
            });
        });

        port.on('error', (err) => {
            console.error(`Scanner Error ${config.port}: ${err.message}`);
        });
    });
};

module.exports = initScannerService;