import { useState } from "react";

export default function App() {
  const [expr, setExpr] = useState("");

  const circles = {
    A: { cx: 150, cy: 150, r: 70 },
    B: { cx: 250, cy: 150, r: 70 },
    C: { cx: 200, cy: 250, r: 70 },
  };

  const convertExpression = (input) => {
    let result = input.trim();
    result = result.replace(/T/g, "XOR");

    const processComplements = (str) => {
      const complementRegex = /\(([^()]+)\)'/g;
      let match;
      let newStr = str;

      while ((match = complementRegex.exec(str)) !== null) {
        const innerExpr = match[1];
        const convertedInner = convertOperators(innerExpr);
        newStr = newStr.replace(match[0], `!(${convertedInner})`);
        complementRegex.lastIndex = 0;
        str = newStr;
      }

      newStr = newStr.replace(/([ABC])'/g, "!$1");
      return newStr;
    };

    const convertOperators = (str) => {
      return str.replace(/U/g, "||").replace(/n/g, "&&").replace(/-/g, "&& !");
    };

    result = processComplements(result);
    result = convertOperators(result);
    result = result.replace(/XOR/g, "!=");

    if (!result.includes("return")) result = "return " + result;

    return result;
  };

  const isInCircle = (x, y, circle) => {
    const dx = x - circle.cx;
    const dy = y - circle.cy;
    return dx * dx + dy * dy <= circle.r * circle.r;
  };

  const getShadedPoints = () => {
    if (!expr.trim()) return [];
    const points = [];
    const spacing = 2.5;

    try {
      const jsExpr = convertExpression(expr);
      console.log(jsExpr);
      const evalFn = new Function("A", "B", "C", jsExpr);

      for (let x = 50; x <= 350; x += spacing) {
        for (let y = 50; y <= 350; y += spacing) {
          const inA = isInCircle(x, y, circles.A);
          const inB = isInCircle(x, y, circles.B);
          const inC = isInCircle(x, y, circles.C);

          try {
            const result = evalFn(inA, inB, inC);
            if (result) points.push({ x, y });
          } catch (e) {
            console(e.message);
          }
        }
      }
    } catch (e) {
      console.error("Expression error:", e);
    }

    return points;
  };

  const shadedPoints = getShadedPoints();

  return (
    <div className="p-5 max-w-5xl mx-auto font-sans">
      <div className="bg-gray-100 p-4 rounded-lg mb-6">
        <label className="block font-bold mb-2">Enter expression:</label>
        <input
          type="text"
          placeholder="e.g. A U B, A n B, A', A - B, A T B"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          className="w-full p-3 text-lg border-2 border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>

      <div className="flex flex-wrap gap-8">
        <svg
          width="400"
          height="400"
          viewBox="0 0 400 400"
          className="border border-gray-300 rounded-lg"
        >
          {shadedPoints.map((point, i) => (
            <circle
              key={i}
              cx={point.x}
              cy={point.y}
              r="2"
              fill="#4169E1"
              fillOpacity="0.4"
            />
          ))}

          <circle
            cx={circles.A.cx}
            cy={circles.A.cy}
            r={circles.A.r}
            fill="none"
            stroke="black"
            strokeWidth="2"
          />
          <circle
            cx={circles.B.cx}
            cy={circles.B.cy}
            r={circles.B.r}
            fill="none"
            stroke="black"
            strokeWidth="2"
          />
          <circle
            cx={circles.C.cx}
            cy={circles.C.cy}
            r={circles.C.r}
            fill="none"
            stroke="black"
            strokeWidth="2"
          />

          <text x="120" y="120" className="font-bold text-xl">
            A
          </text>
          <text x="280" y="120" className="font-bold text-xl">
            B
          </text>
          <text x="210" y="320" className="font-bold text-xl">
            C
          </text>
        </svg>

        {/* Operator Guide */}
        <div className="flex-1 min-w-[250px]">
          <div className="bg-blue-100 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">Operator Guide</h3>
            <table className="w-full border-collapse">
              <tbody>
                {[
                  { op: "U", desc: "Union (OR)", example: "A U B" },
                  { op: "n", desc: "Intersection (AND)", example: "A n B" },
                  {
                    op: "'",
                    desc: "Complement (NOT)",
                    example: "A' or (A U B)'",
                  },
                  { op: "-", desc: "Difference (AND NOT)", example: "A - B" },
                  { op: "T", desc: "Symmetric Diff (XOR)", example: "A T B" },
                ].map((row, i) => (
                  <tr
                    key={i}
                    className={i % 2 === 0 ? "bg-blue-50" : "bg-blue-100"}
                  >
                    <td className="px-2 py-2">
                      <code>{row.op}</code>
                    </td>
                    <td className="px-2 py-2">{row.desc}</td>
                    <td className="px-2 py-2">
                      <code>{row.example}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
