#!/bin/bash

while true; do
    clear
    echo "================================"
    echo "  AI Workstation"
    echo "================================"

    # List existing sessions with index
    sessions=$(tmux list-sessions 2>/dev/null)

    if [ -z "$sessions" ]; then
        echo "  No active sessions"
        echo ""
    else
        echo "Active sessions:"
        echo ""
        i=1
        while IFS= read -r line; do
            echo "  $i) $line"
            ((i++))
        done <<< "$sessions"
        echo ""
    fi

    echo "--------------------------------"
    echo "  n) New Shell"
    echo "  c) New Claude Session"
    echo "  q) Quit"
    echo "================================"
    read -p "Select: " choice

    # Check if choice is a number (existing session)
    if [[ "$choice" =~ ^[0-9]+$ ]]; then
        session_name=$(tmux list-sessions 2>/dev/null | sed -n "${choice}p" | cut -d: -f1)
        if [ -n "$session_name" ]; then
            tmux attach-session -t "$session_name"
        else
            echo "Invalid selection"
            sleep 1
        fi
    else
        case $choice in
          n)
            tmux new-session
            ;;
          c)
            echo ""
            echo "Select a directory under ~/Code:"
            echo ""
            dirs=()
            i=1
            for d in ~/Code/*/; do
                dirname=$(basename "$d")
                dirs+=("$dirname")
                echo "  $i) $dirname"
                ((i++))
            done
            echo ""
            echo "  0) ~/Code (root)"
            echo ""
            read -p "Directory: " dir_choice

            if [[ "$dir_choice" == "0" || -z "$dir_choice" ]]; then
                selected_dir="~/Code"
            elif [[ "$dir_choice" =~ ^[0-9]+$ ]] && (( dir_choice >= 1 && dir_choice <= ${#dirs[@]} )); then
                selected_dir="~/Code/${dirs[$((dir_choice-1))]}"
            else
                echo "Invalid selection"
                sleep 1
                continue
            fi

            tmux new-session -c "$selected_dir" -s "claude-$RANDOM" \; send-keys "claude" Enter
            ;;
          q)
            exit 0
            ;;
          *)
            echo "Invalid selection"
            sleep 1
            ;;
        esac
    fi
done
