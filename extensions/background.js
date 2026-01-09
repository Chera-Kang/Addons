chrome.action.onClicked.addListener(() => {
  chrome.windows.create({
    url: "main.html",
    type: "popup",
    width: 600,
    height: 600,
    focused: true,
  }, (win) => {
    // 드래그 리사이즈 및 최대화 허용
    chrome.windows.update(win.id, { state: "normal" });
  });
});
