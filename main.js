let data;
let lines;

const renderVisualization = () => {
    const containerWidth = document.getElementById("visualization").clientWidth;
    const containerHeight = document.getElementById("visualization").clientHeight;

    const margin = {
        top: 0 * containerHeight,
        right: 0.1 * containerWidth,
        bottom: 0 * containerHeight,
        left: 0.1 * containerWidth
    };

    const width = containerWidth - (margin.right + margin.left);
    const height = containerHeight - (margin.top + margin.bottom);

    const svg = d3.select(`#visualization`);
    const chartArea = svg.append('g')
        .attr("transform", `translate(${margin.left}, ${margin.top})`);

    const yMaxIndex = d3.maxIndex(data, d => d.dr);
    console.log(yMaxIndex)
    const yMax = data[yMaxIndex]
    const yScale = d3.scaleLinear().domain([0, yMax.dr + 1]).range([0, height]);

    const numSlots = yMax.dr + 2;
    const streamBases = [];

    for (let i = 0; i <= numSlots; i++) {
        streamBases.push(0);
    }

    const streams = [];

    const dataCopy = JSON.parse(JSON.stringify(data));

    dataCopy.reverse().forEach(d => {
        const forward = [];
        const backward = [];

        // forward.push({ d: d.dr - 1, s: 0 });
        // backward.push({ d: d.dr - 1, s: 0 });

        let lastP = null;
        for (i = d.dr; i <= numSlots; i++) {
            const newValue = 3 / Math.sqrt(i - d.dr + 1);
            const p = {
                d: i,
                s: streamBases[i] + newValue
            };
            forward.push(p);

            backward.push({
                d: i,
                s: -streamBases[i] - newValue
            });

            streamBases[i] += newValue;

            lastP = p;
        }

        forward.push(lastP);
        forward.push(lastP);
        const newLastP = JSON.parse(JSON.stringify(lastP))
        newLastP.s = -newLastP.s;
        backward.push(newLastP);
        backward.push(newLastP);

        forward.push(...backward.reverse());

        streams.push({
            ps: forward,
            q: d.q
        });
    });

    console.log(streams);
        
    const maxP = d3.max(streamBases);
    const xScale = d3.scaleLinear().domain([-maxP, maxP]).range([0, width]);

    const colourMap = {
        "g": "#FD3E81",
        "m": "#BB2244",
        "b": "#780606"
    };

    chartArea.selectAll("path")
        .data(streams.reverse())
        .join("path")
        .attr("d", d => d3.line().x(p => xScale(p.s)).y(p => yScale(p.d)).curve(d3.curveCatmullRomClosed)(d.ps))
        .attr("fill", d => colourMap[d.q])
        // .attr("stroke", "black")
        // .attr("stroke-width", 0.25);
};

const resizeAndRender = () => {
    d3.selectAll("#visualization > *").remove();

    renderVisualization();
};

window.onresize = resizeAndRender;

Promise.all([d3.json('data/data.json')]).then(([_data]) => {
    data = _data;
    data.forEach(d => {
        d.d1 = +d.d.split("-")[0];
        d.d2 = +d.d.split("-")[1];
        d.dr = 12 * d.d1 + d.d2;
    });

    resizeAndRender();
});