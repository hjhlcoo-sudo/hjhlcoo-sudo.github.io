// 멀티대전용 수학: 기기마다 셈이 한 끗도 다르지 않게 더하기·곱하기·나누기·제곱근만 쓴다(브라우저의 Math.sin 따위는 끝자리가 다를 수 있다)
const P=3.141592653589793,T=6.283185307179586,H=1.5707963267948966,Q=.7853981633974483,s0=x=>{const y=x*x;return x*(1+y*(-1/6+y*(1/120+y*(-1/5040+y*(1/362880+y*(-1/39916800+y/6227020800))))));};
const sin=x=>{x-=Math.round(x/T)*T;if(x>H)x=P-x;else if(x<-H)x=-P-x;return s0(x);},cos=x=>sin(x+H);
const at=x=>{let a=0;if(x>.4142135623730951){a=Q;x=(x-1)/(x+1);}const y=x*x;return a+x*(1+y*(-1/3+y*(1/5+y*(-1/7+y*(1/9+y*(-1/11+y*(1/13+y*(-1/15+y/17))))))));};
const atan2=(y,x)=>{const a=Math.abs(x),b=Math.abs(y);if(!a&&!b)return 0;let r=b<=a?at(b/a):H-at(a/b);if(x<0)r=P-r;return y<0?-r:r;};
const hypot=(a,b)=>Math.sqrt(a*a+b*b);
const exp=x=>{let n=Math.round(x/.6931471805599453),r=x-n*.6931471805599453,s=1,t=1;for(let i=1;i<12;i++){t*=r/i;s+=t;}for(;n>0;n--)s*=2;for(;n<0;n++)s*=.5;return s;};
const pow=(a,n)=>{let r=1;for(let i=0;i<n;i++)r*=a;return r;};// 지수는 0 이상의 정수만
export const D={sin,cos,atan2,hypot,exp,pow};
