package utils

import (
	"net/mail"
	"regexp"
	"unicode/utf8"
)

var usernameRegex = regexp.MustCompile(`^[a-zA-Z0-9_]+$`)

func ValidateEmail(email string) bool {
	_, err := mail.ParseAddress(email)
	return err == nil
}

func ValidateUsername(username string) bool {
	length := utf8.RuneCountInString(username)
	if length < 3 || length > 20 {
		return false
	}
	return usernameRegex.MatchString(username)
}

func ValidatePassword(password string) bool {
	return utf8.RuneCountInString(password) >= 8
}
