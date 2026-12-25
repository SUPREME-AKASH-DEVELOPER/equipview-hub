# EquipView

Drop in a CSV of plant equipment and every row becomes a machine you can read at a glance. A wider pipe means more flow, deeper pink means hotter, and the needle is pressure.

**Live:** https://equipview-hub.vercel.app

![EquipView showing fifteen machines on a purple drawing sheet](public/og.jpg)

## What it does

- Reads a CSV, or rows pasted from a spreadsheet, and draws a pump, valve, compressor, reactor, condenser or heat exchanger for each one. Anything else gets a plain housing.
- Shows one machine's numbers next to the average for its kind.
- Lets you slide a limit for flow, pressure or temperature. Every machine past it is flagged on the sheet, in the list and in the table.
- Says in words how closely pressure follows temperature, and plots it.
- Sorts the full table, and prints it or saves it as a PDF.
- Keeps your last five files in the browser. Nothing is uploaded.

## The file it expects

```csv
Equipment Name,Type,Flowrate,Pressure,Temperature
Pump-1,Pump,120,5.2,110
```

Units in the header, such as `Flow rate (m3/h)`, are fine. Rows without usable numbers are left out, and the page says which ones. There is a sample in [`public/sample_equipment_data.csv`](public/sample_equipment_data.csv).

## Limits

- Pipe width, colour and needle are scaled between the lowest and highest values in the file, so two files can't be compared by eye.
- Units aren't converted. Flow is read as m³/h, pressure as bar and temperature as °C.

## Run it

```sh
npm install
npm run dev
npm test
npm run build
```

React, TypeScript, Tailwind CSS and Papa Parse. The charts and machines are plain HTML and SVG.
