#!/bin/zsh
# usage: word2pdf.sh src.docx  -> ~/Documents/SIDC/word/proposal.pdf
cp "$1" ~/Documents/SIDC/word/proposal.docx
rm -f ~/Documents/SIDC/word/proposal.pdf
osascript <<'OSA'
set inPath to (POSIX path of (path to home folder)) & "Documents/SIDC/word/proposal.docx"
set outPath to (POSIX path of (path to home folder)) & "Documents/SIDC/word/proposal.pdf"
tell application "Microsoft Word"
	open POSIX file inPath
	delay 3
	set d to active document
	save as d file name outPath file format format PDF
	close d saving no
end tell
OSA
