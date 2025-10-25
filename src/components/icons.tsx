import type { SVGProps } from "react";

export function SplitTipLogo(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 256 256"
            width="1em"
            height="1em"
            {...props}
        >
            <path fill="none" d="M0 0h256v256H0z" />
            <path
                fill="hsl(var(--primary))"
                d="M168 40h-80a8 8 0 0 0-8 8v40h96V48a8 8 0 0 0-8-8Z"
                opacity={0.2}
            />
            <path
                d="M213.3 203.73a8 8 0 0 1-10.6 2.07l-29.3-17.58a8 8 0 0 1-2.07-10.6l32-53.33a8 8 0 0 1 10.6-2.07l29.3 17.58a8 8 0 0 1 2.07 10.6Zm-165.3-51.26a8 8 0 0 0-10.6 2.07l-29.3 17.58a8 8 0 0 0 2.07 10.6l32 53.33a8 8 0 0 0 10.6-2.07l29.3-17.58a8 8 0 0 0-2.07-10.6Z"
                fill="hsl(var(--primary))"
                opacity={0.2}
            />
            <path
                fill="none"
                stroke="hsl(var(--primary))"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={16}
                d="M173.33 88H82.67a32 32 0 0 0-32 32v69.33a16 16 0 0 0 24.57 13.29l21.43-12.86v-5.1a20 20 0 0 1 20-20h50.66a20 20 0 0 1 20 20v5.1l21.43 12.86A16 16 0 0 0 205.33 189.33V120a32 32 0 0 0-32-32Z"
            />
            <path
                fill="none"
                stroke="hsl(var(--primary))"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={16}
                d="M168 88V48a8 8 0 0 0-8-8H96a8 8 0 0 0-8 8v40"
            />
            <path
                fill="none"
                stroke="hsl(var(--accent))"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={16}
                d="M128 136v40"
            />
        </svg>
    )
}
