'use strict';
const byId = id => document.getElementById(id);
function effectivePay(id, hourly) {
  const minutes = Number(byId(id).value);
  const pay = hourly * 2 / (2 + minutes / 30);
  byId(id + 'Time').textContent = minutes + ' 分钟';
  byId(id + 'Pay').textContent = pay.toFixed(2);
  byId(id).setAttribute('aria-valuetext', minutes + ' 分钟');
  return pay;
}
function comparePay() {
  const delta = effectivePay('math', 130) - effectivePay('english', 150);
  byId('result').textContent = Math.abs(delta) < 0.005
    ? '算上往返，两份家教的综合时薪相同。'
    : '算上往返，' + (delta > 0 ? '高一数学' : '初三英语') + '每小时多赚 ' + Math.abs(delta).toFixed(2) + ' 元。';
}
for (const slider of document.querySelectorAll('.calculator input')) {
  slider.addEventListener('input', comparePay);
}
comparePay();
