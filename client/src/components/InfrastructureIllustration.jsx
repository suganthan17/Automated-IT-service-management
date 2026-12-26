
const InfrastructureIllustration = () => {
    return (
        <svg
            viewBox="0 0 640 480"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto w-full max-w-[620px]"
            aria-hidden="true"
            fill="none"
        >

            {/* Isometric platform */}

            <polygon
                points="320,115 590,270 320,425 50,270"
                fill="#F5F5FF"
                stroke="#E0E7FF"
            />

            {/* Platform grid */}

            {[0, 1, 2, 3, 4].map((i) => (
                <path
                    key={i}
                    d={`
                        M${104 + i * 54} ${239 - i * 31}
                        l270 155
                        M${104 + i * 54} ${301 + i * 31}
                        l270 -155
                    `}
                    stroke="#E4E4F5"
                    strokeWidth="1"
                />
            ))}

            {/* Network connections */}

            <g
                stroke="#818CF8"
                strokeWidth="2.5"
                strokeDasharray="6 5"
                strokeLinejoin="round"
            >
                <path d="M320 270 L160 270 L125 290" />
                <path d="M320 270 L470 270 L510 293" />
                <path d="M320 270 L320 365" />
                <path d="M320 270 L320 165" />
            </g>

            {/* Central server */}

            <g>

                <polygon
                    points="260,90 320,56 380,90 320,125"
                    fill="#A5B4FC"
                />

                <polygon
                    points="260,90 320,125 320,260 260,225"
                    fill="#6366F1"
                />

                <polygon
                    points="320,125 380,90 380,225 320,260"
                    fill="#3730A3"
                />

                {[0, 1, 2, 3].map((i) => (
                    <g key={i}>

                        <polygon
                            points={`
                                268,${106 + i * 29}
                                312,${132 + i * 29}
                                312,${150 + i * 29}
                                268,${124 + i * 29}
                            `}
                            fill="#312E81"
                        />

                        <circle
                            cx="276"
                            cy={119 + i * 29}
                            r="2.5"
                            fill="#A5F3FC"
                        />

                        <path
                            d={`M285 ${124 + i * 29} l19 11`}
                            stroke="#A5B4FC"
                            strokeWidth="2"
                        />

                    </g>
                ))}

            </g>

            {/* Desktop computer platform */}

            <g>

                <polygon
                    points="65,282 139,240 213,282 139,324"
                    fill="#DFE3FF"
                />

                <polygon
                    points="65,282 139,324 139,335 65,293"
                    fill="#A5B4FC"
                />

                <polygon
                    points="139,324 213,282 213,293 139,335"
                    fill="#818CF8"
                />

                {/* Monitor */}

                <polygon
                    points="87,206 159,247 159,297 87,256"
                    fill="#4338CA"
                />

                <polygon
                    points="94,217 152,250 152,285 94,252"
                    fill="#EEF2FF"
                />

                <path
                    d="M101 237 l12 7 10 -3 19 19"
                    stroke="#6366F1"
                    strokeWidth="2"
                />

                <path
                    d="M123 277 v17 l17 10"
                    stroke="#6366F1"
                    strokeWidth="5"
                />

            </g>

            {/* Laptop platform */}

            <g>

                <polygon
                    points="430,282 504,240 578,282 504,324"
                    fill="#DFE3FF"
                />

                <polygon
                    points="430,282 504,324 504,335 430,293"
                    fill="#A5B4FC"
                />

                <polygon
                    points="504,324 578,282 578,293 504,335"
                    fill="#818CF8"
                />

                {/* Laptop screen */}

                <polygon
                    points="463,224 533,184 533,246 463,286"
                    fill="#4338CA"
                />

                <polygon
                    points="470,228 526,196 526,242 470,274"
                    fill="#EEF2FF"
                />

                <path
                    d="M478 248 l39 -22 M478 257 l30 -17"
                    stroke="#818CF8"
                    strokeWidth="3"
                />

                {/* Laptop keyboard */}

                <polygon
                    points="463,286 533,246 556,260 486,300"
                    fill="#A5B4FC"
                />

            </g>

            {/* Network router */}

            <g>

                <polygon
                    points="275,345 320,319 365,345 320,371"
                    fill="#A5B4FC"
                />

                <polygon
                    points="275,345 320,371 320,391 275,365"
                    fill="#6366F1"
                />

                <polygon
                    points="320,371 365,345 365,365 320,391"
                    fill="#4338CA"
                />

                {[0, 1, 2, 3].map((i) => (
                    <path
                        key={i}
                        d={`M${282 + i * 9} ${353 + i * 5} l0 5`}
                        stroke="#E0E7FF"
                        strokeWidth="4"
                    />
                ))}

                {/* Wireless signal */}

                <path
                    d="
                        M320 339 V310
                        M307 318 Q320 305 333 318
                        M298 309 Q320 287 342 309
                    "
                    stroke="#6366F1"
                    strokeWidth="3"
                    strokeLinecap="round"
                />

            </g>

            {/* Cloud infrastructure */}

            <g>

                <path
                    d="
                        M280 47
                        C259 47 257 22 276 16
                        C281 -3 310 -5 320 12
                        C342 -3 366 14 365 31
                        C389 36 383 58 363 58
                        H280Z
                    "
                    transform="translate(0 8)"
                    fill="#EEF2FF"
                    stroke="#A5B4FC"
                    strokeWidth="2"
                />

                <path
                    d="M320 28 V50 M310 38 L320 28 L330 38"
                    stroke="#6366F1"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

            </g>

            {/* Network nodes */}

            {[
                [160, 270],
                [470, 270],
                [320, 290]
            ].map(([x, y], index) => (
                <circle
                    key={index}
                    cx={x}
                    cy={y}
                    r="4"
                    fill="#6366F1"
                />
            ))}

        </svg>
    );
};

export default InfrastructureIllustration;
